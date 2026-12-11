---
name: crear-endpoint
# Claude usa esta skill por su cuenta si la petición coincide con `description`.
description: Crea una ruta de API en server/api con los patrones del proyecto. Úsala cuando pidan un endpoint o una ruta nueva.
argument-hint: "<método> <ruta> <qué hace>"
---

# Crear un endpoint

Petición: $ARGUMENTS

1. Si falta el método, la ruta o qué debe hacer, pregúntalo.
2. Lee [plantilla-endpoint.ts](plantilla-endpoint.ts), en la carpeta de esta skill, y una ruta parecida de `server/api/`.
3. Crea el archivo según su ruta y método:
   - `GET /api/donations/summary` va en `server/api/donations/summary.get.ts`
   - `POST /api/donations` va en `server/api/donations/index.post.ts`
4. Adapta la plantilla y quita lo que no uses, incluidos los comentarios `PLANTILLA`.
5. Pon la lógica pura en `shared/`, o en `server/utils/` si es solo del servidor, y agrégale pruebas en `tests/`.
6. Ejecuta `npm test` y `npm run typecheck`.
7. Resume qué creaste y da un comando `curl` para probarlo en local.
