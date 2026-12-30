# Liftoff with Google Antigravity — Hello, World(s)! y Voyager

![Estado: curso completado](https://img.shields.io/badge/estado-curso%20completado-2ea44f)
![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-f7df1e)
![Python](https://img.shields.io/badge/Python-Flask-3776ab)
![Firebase](https://img.shields.io/badge/Firebase-Hosting%20%2B%20Firestore-ffca28)

**Demo en vivo: [curso-antigravity-f8bb3.web.app](https://curso-antigravity-f8bb3.web.app)**

![Pantalla de inicio de Voyager, con la misión de conectar las doce constelaciones del zodiaco](docs/assets/voyager-inicio.png)

Repositorio de mi trabajo en el curso **Liftoff with Google Antigravity: Build a Video Game with AI** de Google Skills, que completé el 24 de diciembre de 2026. Contiene las tres sesiones del curso: una aplicación exploradora del sistema solar, su despliegue con Firebase y un videojuego arcade construido orquestando tres agentes de IA en paralelo.

## Contenido

| Carpeta | Sesión | Descripción |
| --- | --- | --- |
| [`01-hello-world/`](01-hello-world/) | Hello, World(s)! | Explorador interactivo de los ocho planetas del sistema solar en un único `index.html` (HTML, CSS y JavaScript sin dependencias). Versión en español. |
| [`02-firebase/`](02-firebase/) | Firebase | Despliegue de la aplicación con Firebase Hosting y configuración de Firestore. Es la versión publicada en la demo en vivo. Incluye también una imagen Docker con nginx como vía alternativa de despliegue. |
| [`03-voyager/`](03-voyager/) | Voyager | Videojuego arcade de exploración espacial: conectar las estrellas de las doce constelaciones del zodiaco contra reloj, con tabla de clasificación persistente en Firestore servida por un backend Flask. |

> **Por qué conviven dos versiones de Hello, World(s)!:** la de `01-hello-world/` es la versión de la primera sesión, en español y sin dependencias, tal como se construyó; la de `02-firebase/` es la versión desplegada, adaptada para Firebase Hosting. Mantener ambas documenta el proceso completo —construcción y despliegue— en lugar de quedarse solo con el resultado final.

## Capturas de Voyager

| Nivel 2/12: Tauro | Nivel 7/12: Libra |
| --- | --- |
| ![Partida de Voyager en el nivel de Tauro, conectando las estrellas de la constelación](docs/assets/voyager-tauro.png) | ![Partida de Voyager en el nivel de Libra, con la nave avanzando hacia la siguiente estrella](docs/assets/voyager-libra.png) |

## Qué aprendí

- **Orquestación de tres agentes en paralelo.** En Voyager repartí el trabajo entre tres agentes con dominios de archivos separados para evitar colisiones: el agente A construyó el motor del juego (`public/game.js`), el agente B la tabla de clasificación y el servidor (`public/leaderboard.js`, `main.py`) y el agente C validó el conjunto y se encargó del despliegue.
- **Contratos compartidos con `SKILL.md`.** El archivo [`.agents/skills/orchestration/SKILL.md`](03-voyager/.agents/skills/orchestration/SKILL.md) fijó antes de escribir código la arquitectura, la propiedad de cada archivo, el puente de comunicación entre agentes (`window.Voyager`, con estados `START`, `PLAYING`, `FAIL`, `WIN` y `LEADERBOARD`), el contrato de la API y las reglas de seguridad. Los tres agentes trabajaron contra ese contrato sin pisarse.
- **Validación en el navegador con MCP.** Utilicé las herramientas de Chrome DevTools a través de MCP para inspeccionar y validar el comportamiento del juego en el navegador durante el desarrollo.
- **Firebase y Firestore.** Desplegué la aplicación de la primera sesión con Firebase Hosting y utilicé Firestore como almacén de la tabla de clasificación de Voyager, accedido únicamente desde el servidor. El backend valida cada puntuación, aplica un límite de frecuencia por IP y un tope diario de escrituras para acotar el coste y el abuso.
- **Despliegue en Google Cloud.** El servidor de Voyager está preparado para Cloud Run (Flask con gunicorn, puerto tomado de la variable `PORT`, credenciales por defecto sin claves en el código).

## Cómo ejecutar

### 01 — Hello, World(s)!

Aplicación estática sin dependencias. Basta abrir `01-hello-world/index.html` en el navegador, o servirla en local:

```bash
cd 01-hello-world
python -m http.server 8000
# http://localhost:8000
```

### 02 — Firebase

La versión desplegada está en [curso-antigravity-f8bb3.web.app](https://curso-antigravity-f8bb3.web.app). Para desplegarla en un proyecto propio de Firebase, hay que sustituir el proyecto indicado en `02-firebase/.firebaserc` y ejecutar:

```bash
cd 02-firebase
firebase deploy --only hosting,firestore
```

### 03 — Voyager

```bash
cd 03-voyager
python -m venv .venv
# Activar el entorno virtual según el sistema operativo
pip install -r requirements.txt
python main.py
# http://localhost:8080
```

El juego funciona en local sin configuración adicional. La tabla de clasificación requiere acceso a Firestore con credenciales por defecto de Google Cloud (`gcloud auth application-default login` o un entorno de Cloud Run); sin ellas, el juego se juega con normalidad y solo falla la carga y el envío de puntuaciones.

## Credencial

Este curso **no emite insignia de Credly**. La credencial verificable es mi perfil público de Google Skills, donde consta la finalización del curso:

- **Google Skills:** [skills.google/public_profiles/3febff38-e7d7-4dee-b128-ed51a62f3942](https://www.skills.google/public_profiles/3febff38-e7d7-4dee-b128-ed51a62f3942)
- **LinkedIn:** [linkedin.com/in/david-carrillo-mazuelas-b8059a324](https://www.linkedin.com/in/david-carrillo-mazuelas-b8059a324/)

## Licencia

Código publicado bajo licencia [MIT](LICENSE). El planteamiento de las sesiones pertenece al curso de Google Skills citado; la implementación recogida en este repositorio es mi trabajo durante el curso.

---

David Carrillo Mazuelas · 2026 · [github.com/David22mx1](https://github.com/David22mx1)
