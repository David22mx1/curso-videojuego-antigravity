# Sesión 2 — Firebase

Segunda sesión del curso **Liftoff with Google Antigravity: Build a Video Game with AI** (Google Skills).

Desplegué la aplicación de la [sesión 1](../01-hello-world/) con Firebase Hosting y configuré Firestore en el mismo proyecto. La versión publicada está en [curso-antigravity-f8bb3.web.app](https://curso-antigravity-f8bb3.web.app) y su código es el de `public/index.html`.

## Contenido

| Archivo | Función |
| --- | --- |
| `public/index.html` | Versión desplegada de la aplicación (en inglés). |
| `firebase.json` | Configuración de Hosting (carpeta `public/`) y de Firestore. |
| `.firebaserc` | Proyecto de Firebase de destino (`curso-antigravity-f8bb3`). |
| `firestore.rules` | Reglas de acceso a Firestore. Son las reglas temporales del modo de prueba del curso, con fecha de caducidad; no son aptas para producción. |
| `firestore.indexes.json` | Índices de Firestore (ninguno definido). |
| `Dockerfile` y `nginx.conf` | Vía alternativa de despliegue: imagen nginx que sirve la misma página en el puerto 8080, pensada para Cloud Run. |

## Ejecución

Para desplegar en un proyecto propio, sustituir el proyecto de `.firebaserc` y ejecutar:

```bash
firebase deploy --only hosting,firestore
```

Alternativa con Docker:

```bash
docker build -t hello-worlds .
docker run -p 8080:8080 hello-worlds
# http://localhost:8080
```
