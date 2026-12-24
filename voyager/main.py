import os
import re
import time
import threading
from datetime import datetime, timezone
from flask import Flask, request, jsonify, send_from_directory
from google.cloud import firestore

app = Flask(__name__, static_folder="public", static_url_path="")

# Firestore client using default credentials (no hardcoded project or credentials)
_db = None

def get_db():
    global _db
    if _db is None:
        _db = firestore.Client()
    return _db

# In-memory rate limiter: max 1 POST /api/scores per 3 seconds per client IP
rate_limit_lock = threading.Lock()
ip_last_post = {}

def get_client_ip(req):
    xff = req.headers.get("X-Forwarded-For")
    if xff:
        # First address in X-Forwarded-For header when present
        return xff.split(",")[0].strip()
    return req.remote_addr or "unknown"

@app.route("/")
def index():
    return send_from_directory("public", "index.html")

@app.route("/api/scores", methods=["GET", "POST"])
def api_scores():
    if request.method == "GET":
        try:
            db = get_db()
            scores_ref = db.collection("scores")
            query = scores_ref.order_by("score", direction=firestore.Query.DESCENDING).limit(10)
            top_scores = []
            for doc in query.stream():
                doc_data = doc.to_dict()
                top_scores.append({
                    "name": doc_data.get("name", ""),
                    "score": doc_data.get("score", 0)
                })
            return jsonify(top_scores), 200
        except Exception as e:
            app.logger.error(f"Error fetching scores: {e}")
            return jsonify({"error": "Failed to retrieve scores"}), 500

    elif request.method == "POST":
        # Rule check order:
        # 1. Validate request body (size, fields, name, score) -> 400 if invalid
        # 2. Check rate limit -> 429 if exceeded
        # 3. Check daily cap in transaction -> 429 if cap reached

        # Body size check (max 512 bytes)
        if request.content_length is not None and request.content_length > 512:
            return jsonify({"error": "Payload too large. Maximum size is 512 bytes."}), 400

        raw_data = request.get_data(cache=True)
        if len(raw_data) > 512:
            return jsonify({"error": "Payload too large. Maximum size is 512 bytes."}), 400

        if not request.is_json:
            return jsonify({"error": "Invalid content type. Expected application/json."}), 400

        try:
            data = request.get_json(silent=True)
        except Exception:
            return jsonify({"error": "Malformed JSON body."}), 400

        if not isinstance(data, dict):
            return jsonify({"error": "Request body must be a JSON object."}), 400

        # Reject unknown fields (strictly {"name", "score"})
        if set(data.keys()) != {"name", "score"}:
            return jsonify({"error": "Invalid fields. Body must only contain 'name' and 'score'."}), 400

        name = data.get("name")
        score = data.get("score")

        # Validate name: exactly 3 characters A-Z or 0-9
        if not isinstance(name, str) or not re.match(r"^[A-Z0-9]{3}$", name):
            return jsonify({"error": "Invalid name: must be exactly 3 characters matching ^[A-Z0-9]{3}$"}), 400

        # Validate score: integer within plausible range (and not a boolean)
        if not isinstance(score, int) or isinstance(score, bool):
            return jsonify({"error": "Invalid score: must be an integer."}), 400

        if score < 0 or score > 10000000:
            return jsonify({"error": "Score out of plausible range (0 to 10,000,000)."}), 400

        # Step 2: Rate limit check (at most 1 POST per 3 seconds per IP)
        client_ip = get_client_ip(request)
        now = time.time()
        with rate_limit_lock:
            last_time = ip_last_post.get(client_ip, 0)
            if now - last_time < 3.0:
                return jsonify({"error": "Rate limit exceeded. Maximum 1 submission per 3 seconds."}), 429
            ip_last_post[client_ip] = now

        # Step 3: Daily write cap check (at most 100 scores per UTC day) inside transaction
        try:
            db = get_db()
            today_utc = datetime.now(timezone.utc).strftime("%Y-%m-%d")
            daily_doc_ref = db.collection("meta").document(f"daily-{today_utc}")
            score_doc_ref = db.collection("scores").document()

            transaction = db.transaction()

            @firestore.transactional
            def record_score_in_transaction(txn):
                daily_snap = daily_doc_ref.get(transaction=txn)
                current_count = 0
                if daily_snap.exists:
                    current_count = daily_snap.to_dict().get("count", 0)

                if current_count >= 100:
                    return False

                if daily_snap.exists:
                    txn.update(daily_doc_ref, {"count": current_count + 1})
                else:
                    txn.set(daily_doc_ref, {"count": 1})

                txn.set(score_doc_ref, {
                    "name": name,
                    "score": score,
                    "timestamp": firestore.SERVER_TIMESTAMP
                })
                return True

            success = record_score_in_transaction(transaction)
            if not success:
                return jsonify({"error": "Daily write cap reached (maximum 100 scores per day)."}), 429

        except Exception as e:
            app.logger.error(f"Firestore error during score submission: {e}")
            return jsonify({"error": "Failed to record score in database."}), 500

        return jsonify({"name": name, "score": score}), 201

@app.errorhandler(400)
def bad_request(e):
    return jsonify({"error": "Bad request"}), 400

@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Not found"}), 404

@app.errorhandler(405)
def method_not_allowed(e):
    return jsonify({"error": "Method not allowed"}), 405

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    app.run(host="0.0.0.0", port=port)
