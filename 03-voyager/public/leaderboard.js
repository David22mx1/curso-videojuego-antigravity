/**
 * Voyager - Leaderboard & High Score UI (Agent B)
 * Implements window.Voyager.showLeaderboard(score) and coordinates
 * state hand-off and game resets with Agent A's engine.
 */

(function () {
  'use strict';

  // Ensure global communication bridge
  window.Voyager = window.Voyager || {};

  // State Enum definition per section 3
  window.Voyager.STATES = window.Voyager.STATES || {
    START: 'START',
    PLAYING: 'PLAYING',
    FAIL: 'FAIL',
    WIN: 'WIN',
    LEADERBOARD: 'LEADERBOARD'
  };

  let currentScore = 0;
  let hasSubmitted = false;
  let isSubmitting = false;

  /**
   * Helper to fetch and display top 10 scores from GET /api/scores
   */
  async function fetchTopScores() {
    const listContainer = document.getElementById('leaderboard-entries');
    if (!listContainer) return;

    try {
      listContainer.innerHTML = '<div class="leaderboard-loading">SCANNING SECTOR RECORDS...</div>';
      const response = await fetch('/api/scores');
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }
      const scores = await response.json();

      if (!Array.isArray(scores) || scores.length === 0) {
        listContainer.innerHTML = '<div class="leaderboard-empty">NO PILOT RECORDS IN THIS SECTOR YET.</div>';
        return;
      }

      let html = '<div class="leaderboard-table">';
      html += '<div class="leaderboard-row header-row"><span>RANK</span><span>PILOT</span><span>SCORE</span></div>';
      scores.slice(0, 10).forEach((entry, index) => {
        const rank = (index + 1).toString().padStart(2, '0');
        const name = (entry.name || '---').substring(0, 3).toUpperCase();
        const scoreVal = Number(entry.score) || 0;
        html += `<div class="leaderboard-row"><span>#${rank}</span><span>${name}</span><span>${scoreVal}</span></div>`;
      });
      html += '</div>';
      listContainer.innerHTML = html;
    } catch (err) {
      console.error('[Voyager] Failed to fetch leaderboard:', err);
      listContainer.innerHTML = '<div class="leaderboard-error">ARCHIVE COMM LINK OFFLINE. UNABLE TO LOAD SCORES.</div>';
    }
  }

  /**
   * Handles 3-character initials submission to POST /api/scores
   */
  async function submitScore() {
    if (isSubmitting || hasSubmitted) return;

    const initialsInput = document.getElementById('leaderboard-initials');
    const statusMsg = document.getElementById('leaderboard-status-msg');
    const submitBtn = document.getElementById('leaderboard-submit-btn');

    if (!initialsInput || !statusMsg) return;

    const initials = initialsInput.value.trim().toUpperCase();

    // Validate 3 characters (A-Z, 0-9)
    if (!/^[A-Z0-9]{3}$/.test(initials)) {
      statusMsg.textContent = 'ENTER EXACTLY 3 LETTERS OR DIGITS (A-Z, 0-9).';
      statusMsg.className = 'leaderboard-msg error-msg';
      initialsInput.focus();
      return;
    }

    isSubmitting = true;
    initialsInput.disabled = true;
    if (submitBtn) submitBtn.disabled = true;
    statusMsg.textContent = 'TRANSMITTING TELEMETRY TO RELAY...';
    statusMsg.className = 'leaderboard-msg info-msg';

    try {
      const payload = {
        name: initials,
        score: Math.floor(currentScore)
      };

      const response = await fetch('/api/scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.status === 201) {
        hasSubmitted = true;
        statusMsg.textContent = 'TRANSMISSION CONFIRMED! SCORE RECORDED.';
        statusMsg.className = 'leaderboard-msg success-msg';
        initialsInput.disabled = true;
        if (submitBtn) submitBtn.disabled = true;
        // Refresh leaderboard to show new score
        await fetchTopScores();
      } else if (response.status === 400) {
        statusMsg.textContent = 'TRANSMISSION REJECTED (400): INVALID DATA FORMAT. CHECK YOUR INITIALS.';
        statusMsg.className = 'leaderboard-msg error-msg';
        initialsInput.disabled = false;
        if (submitBtn) submitBtn.disabled = false;
        initialsInput.focus();
      } else if (response.status === 429) {
        statusMsg.textContent = 'COMM CHANNEL BUSY (429): TOO MANY ATTEMPTS OR DAILY LIMIT REACHED.';
        statusMsg.className = 'leaderboard-msg error-msg';
        initialsInput.disabled = false;
        if (submitBtn) submitBtn.disabled = false;
      } else {
        statusMsg.textContent = `TRANSMISSION ERROR (${response.status}). SUBSPACE PACKET LOST.`;
        statusMsg.className = 'leaderboard-msg error-msg';
        initialsInput.disabled = false;
        if (submitBtn) submitBtn.disabled = false;
      }
    } catch (err) {
      console.error('[Voyager] Score submission failed:', err);
      statusMsg.textContent = 'SUBSPACE COMM LINK FAILURE. PLEASE RETRY.';
      statusMsg.className = 'leaderboard-msg error-msg';
      initialsInput.disabled = false;
      if (submitBtn) submitBtn.disabled = false;
    } finally {
      isSubmitting = false;
    }
  }

  /**
   * Builds the DOM structure inside #leaderboard-screen if not present
   */
  function ensureLeaderboardDOM() {
    let screen = document.getElementById('leaderboard-screen');
    if (!screen) {
      screen = document.createElement('div');
      screen.id = 'leaderboard-screen';
      document.body.appendChild(screen);
    }

    // Populate interior HTML structure
    screen.innerHTML = `
      <div class="leaderboard-container">
        <h1 class="leaderboard-title">HALL OF FAME</h1>
        <p class="leaderboard-subtitle">ZODIAC SECTOR LEADERBOARD</p>
        
        <div class="leaderboard-player-score">
          MISSION SCORE: <span id="leaderboard-score-val">0</span>
        </div>

        <div id="leaderboard-form" class="leaderboard-form">
          <label for="leaderboard-initials" class="leaderboard-label">RECORD PILOT INITIALS:</label>
          <div class="leaderboard-input-row">
            <input 
              type="text" 
              id="leaderboard-initials" 
              maxlength="3" 
              placeholder="AAA" 
              autocomplete="off" 
              spellcheck="false" 
            />
            <button type="button" id="leaderboard-submit-btn">TRANSMIT</button>
          </div>
          <div id="leaderboard-status-msg" class="leaderboard-msg"></div>
        </div>

        <div class="leaderboard-list-wrapper">
          <div class="leaderboard-list-heading">TOP PILOTS</div>
          <div id="leaderboard-entries"></div>
        </div>

        <div class="leaderboard-footer">
          <p class="restart-prompt">&gt;&gt; PRESS [ENTER] TO RESTART MISSION &lt;&lt;</p>
          <button type="button" id="leaderboard-restart-btn" class="arcade-btn" style="margin-top: 12px; font-size: 10px; padding: 8px 16px;">NEW MISSION</button>
        </div>
      </div>
    `;

    // Hook input filter to guarantee uppercase alphanumeric only
    const initialsInput = document.getElementById('leaderboard-initials');
    if (initialsInput) {
      initialsInput.addEventListener('input', function (e) {
        this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      });
      initialsInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.stopPropagation();
          e.preventDefault();
          if (!hasSubmitted && this.value.length === 3) {
            submitScore();
          } else if (hasSubmitted || this.value.length === 0) {
            triggerRestart();
          }
        }
      });
    }

    const submitBtn = document.getElementById('leaderboard-submit-btn');
    if (submitBtn) {
      submitBtn.addEventListener('click', function (e) {
        e.preventDefault();
        submitScore();
      });
    }

    const restartBtn = document.getElementById('leaderboard-restart-btn');
    if (restartBtn) {
      restartBtn.addEventListener('click', function (e) {
        e.preventDefault();
        triggerRestart();
      });
    }

    injectDefaultStyles();
    return screen;
  }

  /**
   * Injects scoped styling for the leaderboard overlay matching retro visual standards
   */
  function injectDefaultStyles() {
    if (document.getElementById('voyager-leaderboard-styles')) return;

    const style = document.createElement('style');
    style.id = 'voyager-leaderboard-styles';
    style.textContent = `
      #leaderboard-screen {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(4, 6, 16, 0.95);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        box-sizing: border-box;
        padding: 20px;
        color: #00ffcc;
        font-family: 'Courier New', Courier, monospace;
      }
      #leaderboard-screen.hidden {
        display: none !important;
      }
      .leaderboard-container {
        max-width: 580px;
        width: 100%;
        border: 2px solid #00ffcc;
        background: rgba(10, 16, 32, 0.9);
        box-shadow: 0 0 25px rgba(0, 255, 204, 0.35), inset 0 0 15px rgba(0, 255, 204, 0.15);
        padding: 24px;
        text-align: center;
        box-sizing: border-box;
      }
      .leaderboard-title {
        font-family: 'Press Start 2P', monospace, sans-serif;
        font-size: 18px;
        color: #ffcc00;
        text-shadow: 0 0 8px rgba(255, 204, 0, 0.8);
        margin: 0 0 8px 0;
        letter-spacing: 1px;
      }
      .leaderboard-subtitle {
        font-size: 12px;
        color: #88bbdd;
        letter-spacing: 2px;
        margin: 0 0 16px 0;
      }
      .leaderboard-player-score {
        font-family: 'Press Start 2P', monospace, sans-serif;
        font-size: 13px;
        color: #ffffff;
        background: rgba(0, 255, 204, 0.1);
        border: 1px dashed #00ffcc;
        padding: 10px;
        margin-bottom: 16px;
      }
      .leaderboard-player-score span {
        color: #00ffcc;
        text-shadow: 0 0 6px #00ffcc;
      }
      .leaderboard-form {
        margin-bottom: 18px;
      }
      .leaderboard-label {
        display: block;
        font-size: 11px;
        color: #aaeebb;
        margin-bottom: 8px;
        letter-spacing: 1px;
      }
      .leaderboard-input-row {
        display: flex;
        justify-content: center;
        gap: 10px;
      }
      #leaderboard-initials {
        font-family: 'Press Start 2P', monospace, sans-serif;
        width: 110px;
        height: 38px;
        font-size: 16px;
        text-align: center;
        background: #000000;
        color: #ffcc00;
        border: 2px solid #ffcc00;
        box-shadow: 0 0 8px rgba(255, 204, 0, 0.5);
        outline: none;
        letter-spacing: 4px;
        box-sizing: border-box;
      }
      #leaderboard-initials:focus {
        border-color: #00ffcc;
        box-shadow: 0 0 12px #00ffcc;
        color: #00ffcc;
      }
      #leaderboard-submit-btn {
        font-family: 'Press Start 2P', monospace, sans-serif;
        font-size: 11px;
        height: 38px;
        padding: 0 14px;
        background: #00ffcc;
        color: #040610;
        border: none;
        cursor: pointer;
        box-shadow: 0 0 10px rgba(0, 255, 204, 0.6);
        transition: background 0.2s, transform 0.1s;
      }
      #leaderboard-submit-btn:hover:not(:disabled) {
        background: #ffcc00;
        box-shadow: 0 0 14px #ffcc00;
        transform: translateY(-1px);
      }
      #leaderboard-submit-btn:disabled, #leaderboard-initials:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .leaderboard-msg {
        min-height: 20px;
        margin-top: 8px;
        font-size: 11px;
        letter-spacing: 1px;
      }
      .leaderboard-msg.info-msg { color: #88ccff; }
      .leaderboard-msg.success-msg { color: #00ff66; text-shadow: 0 0 6px #00ff66; }
      .leaderboard-msg.error-msg { color: #ff4466; text-shadow: 0 0 6px #ff4466; }
      .leaderboard-list-wrapper {
        border-top: 1px solid rgba(0, 255, 204, 0.3);
        border-bottom: 1px solid rgba(0, 255, 204, 0.3);
        padding: 12px 0;
        margin-bottom: 16px;
      }
      .leaderboard-list-heading {
        font-family: 'Press Start 2P', monospace, sans-serif;
        font-size: 11px;
        color: #88bbdd;
        margin-bottom: 8px;
      }
      .leaderboard-table {
        display: flex;
        flex-direction: column;
        gap: 5px;
        font-size: 12px;
        max-height: 200px;
        overflow-y: auto;
      }
      .leaderboard-row {
        display: flex;
        justify-content: space-between;
        padding: 3px 12px;
        background: rgba(0, 255, 204, 0.04);
      }
      .leaderboard-row.header-row {
        font-weight: bold;
        color: #ffcc00;
        border-bottom: 1px solid rgba(255, 204, 0, 0.3);
      }
      .leaderboard-loading, .leaderboard-empty, .leaderboard-error {
        padding: 12px;
        font-size: 11px;
        color: #88bbdd;
      }
      .leaderboard-error { color: #ff6688; }
      .restart-prompt {
        font-family: 'Press Start 2P', monospace, sans-serif;
        font-size: 10px;
        color: #ffffff;
        animation: pulseText 1.2s infinite alternate;
        margin: 0;
      }
      @keyframes pulseText {
        0% { opacity: 0.5; text-shadow: none; }
        100% { opacity: 1; text-shadow: 0 0 8px #00ffcc; }
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Trigger game reset to notify Agent A's engine
   */
  function triggerRestart() {
    const screen = document.getElementById('leaderboard-screen');
    if (screen) {
      screen.classList.add('hidden');
      screen.style.display = 'none';
    }

    if (typeof window.Voyager.resetGame === 'function') {
      window.Voyager.resetGame();
    } else {
      console.warn('[Voyager Leaderboard] window.Voyager.resetGame is not yet defined.');
    }
  }

  /**
   * Reveal the #leaderboard-screen overlay and initialize data
   */
  window.Voyager.showLeaderboard = function (score) {
    window.Voyager.state = window.Voyager.STATES.LEADERBOARD;
    window.Voyager.currentState = window.Voyager.STATES.LEADERBOARD;
    currentScore = typeof score === 'number' ? score : 0;
    hasSubmitted = false;
    isSubmitting = false;

    // Hide other screens if present
    ['start-screen', 'fail-screen', 'win-screen'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.add('hidden');
        el.style.display = 'none';
      }
    });

    const screen = ensureLeaderboardDOM();
    screen.classList.remove('hidden');
    screen.style.display = 'flex';

    const scoreValEl = document.getElementById('leaderboard-score-val');
    if (scoreValEl) {
      scoreValEl.textContent = currentScore;
    }

    const initialsInput = document.getElementById('leaderboard-initials');
    if (initialsInput) {
      initialsInput.value = '';
      initialsInput.disabled = false;
      setTimeout(() => initialsInput.focus(), 50);
    }

    const submitBtn = document.getElementById('leaderboard-submit-btn');
    if (submitBtn) {
      submitBtn.disabled = false;
    }

    const statusMsg = document.getElementById('leaderboard-status-msg');
    if (statusMsg) {
      statusMsg.textContent = '';
      statusMsg.className = 'leaderboard-msg';
    }

    // Fetch top 10 scores
    fetchTopScores();
  };

  // Global keydown handler to let players press Enter to restart
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      if (window.Voyager.currentState === window.Voyager.STATES.LEADERBOARD) {
        const initialsInput = document.getElementById('leaderboard-initials');
        const isInputActive = document.activeElement === initialsInput;

        // If player is typing in the input with 3 characters and hasn't submitted yet
        if (isInputActive && !hasSubmitted && initialsInput.value.length === 3) {
          e.preventDefault();
          submitScore();
        } else if (!isInputActive || hasSubmitted || (initialsInput && initialsInput.value.length === 0)) {
          e.preventDefault();
          triggerRestart();
        }
      }
    }
  });

})();
