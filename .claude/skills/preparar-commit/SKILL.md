---
name: preparar-commit
description: Comprueba los cambios, propone el mensaje y prepara el commit o el PR.
# Solo una persona puede invocarla, con /preparar-commit: Claude no debe decidir cuándo hacer un commit.
disable-model-invocation: true
argument-hint: "[commit | pr]"
---

# Preparar un commit o un PR

Petición: $ARGUMENTS (si está vacía, es un commit)

## Estado actual

Las líneas con `!` se ejecutan antes de que Claude lea la skill, y su resultado ocupa su lugar.

Cambios:

!`git status --short`

Últimos commits:

!`git log --oneline -5`

## Pasos

1. Si no hay cambios y piden un commit, dilo y termina.
2. Ejecuta `npm test` y `npm run typecheck`. Si algo falla, muestra el error y detente. El proyecto no tiene linter.
3. Revisa el diff y los archivos nuevos. Detente si ves secretos, `.env`, `.mcp.json` o `CLAUDE.local.md`.
4. Si los cambios tratan temas distintos, propón separarlos.
5. Propón el mensaje:
   - en inglés e imperativo, como los anteriores: "Add…", "Fix…"
   - título de hasta 72 caracteres
   - cuerpo solo si hace falta explicar el porqué
6. Muestra los archivos y el mensaje, y **espera confirmación**.
7. Agrega los archivos por su nombre, sin `git add .`, y haz el commit.

## Si piden un PR

Va de `develop` hacia `main`. Muestra el título y la descripción, con qué cambia, por qué y cómo se probó. Con la confirmación, haz `git push` y `gh pr create`.
