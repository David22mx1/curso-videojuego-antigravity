# Sesión 3 — Voyager

Tercera sesión del curso **Liftoff with Google Antigravity: Build a Video Game with AI** (Google Skills).

Voyager es un videojuego arcade de exploración espacial con estética retro: piloto una nave que debe conectar las estrellas de las doce constelaciones del zodiaco antes de que se agote el tiempo, que se reduce en cada constelación. Las puntuaciones se guardan en una tabla de clasificación compartida.

Lo construí orquestando tres agentes en paralelo con dominios de archivos separados: el agente A desarrolló el motor del juego, el agente B la tabla de clasificación y el servidor, y el agente C validó el conjunto y preparó el despliegue. El contrato que coordinó a los tres —arquitectura, propiedad de archivos, puente de comunicación `window.Voyager`, contrato de la API y reglas de seguridad— está en [`.agents/skills/orchestration/SKILL.md`](.agents/skills/orchestration/SKILL.md).

## Arquitectura

| Archivo | Responsabilidad |
| --- | --- |
| `public/game.js` | Motor del juego: bucle principal, física, datos de constelaciones y estado local (Canvas 2D, JavaScript sin dependencias). |
| `public/leaderboard.js` | Interfaz de la tabla de clasificación y comunicación con la API. |
| `public/index.html`, `public/style.css` | Pantallas del juego y presentación retro. |
| `main.py` | Servidor Flask: sirve `public/` y expone `GET /api/scores` y `POST /api/scores`. Valida cada envío, limita la frecuencia por IP y aplica un tope diario de escrituras. |
| `requirements.txt`, `Procfile` | Dependencias y arranque con gunicorn (un único worker, requerido por el limitador de frecuencia en memoria). |
| `.gcloudignore` | Excluye el entorno virtual y la carpeta de agentes del despliegue en Cloud Run. |

Las puntuaciones se almacenan en Firestore (colección `scores`), al que solo accede el servidor con credenciales por defecto; el navegador nunca se conecta directamente a la base de datos. No hay claves ni identificadores de proyecto en el código.

## Ejecución

```bash
python -m venv .venv
# Activar el entorno virtual según el sistema operativo
pip install -r requirements.txt
python main.py
# http://localhost:8080
```

Controles: flechas para mover la nave, `SHIFT` para acelerar y `Z` para frenar.

La tabla de clasificación requiere acceso a Firestore con credenciales por defecto de Google Cloud (`gcloud auth application-default login` o un entorno de Cloud Run). Sin ellas, el juego funciona y solo falla la carga y el envío de puntuaciones.
