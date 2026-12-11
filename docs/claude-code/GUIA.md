# Guía: configurar Claude Code en un proyecto real

En este taller vas a ver cómo se adapta Claude Code a un proyecto, usando como ejemplo este sitio de donaciones. Cada sección explica una pieza y termina con un ejercicio. No necesitas conocer Nuxt ni Mercado Pago.

## Las piezas de un vistazo

| Pieza | Sirve para | Cuándo actúa |
| --- | --- | --- |
| [CLAUDE.md](#1-claudemd) | Dar contexto del proyecto | Al iniciar cada sesión |
| [CLAUDE.local.md](#2-claudelocalmd) | Guardar tus preferencias | Al iniciar cada sesión, solo en tu equipo |
| [Reglas](#3-reglas) | Dar instrucciones por tema o carpeta | Siempre, o al trabajar con ciertos archivos |
| [Subagentes](#4-subagentes) | Delegar un trabajo a un especialista | Cuando Claude delega o tú lo pides |
| [Skills](#5-skills) | Reutilizar un procedimiento | Al escribir `/nombre` o cuando Claude la necesita |
| [Permisos](#6-permisos) | Decidir qué se permite y qué se prohíbe | Antes de usar cada herramienta |
| [Hooks](#7-hooks) | Ejecutar código automáticamente | Antes o después de cada acción |
| [MCP](#8-mcp) | Conectar servicios externos | Al iniciar, si lo configuras |

**La idea más importante:** CLAUDE.md, las reglas, los subagentes y las skills son *instrucciones*. Claude procura seguirlas, pero puede equivocarse. Los permisos y los hooks los aplica el programa, sin depender de lo que Claude decida. Si algo no debe pasar nunca, no lo dejes solo en una instrucción.

## Antes de empezar

1. Instala Node 24 y las dependencias con `npm install`.
2. Comprueba que `npm test` termina sin errores.
3. Sin cambios pendientes, crea una rama para practicar: `git switch -c practica`
4. Abre Claude Code en la carpeta del proyecto y acepta confiar en ella.

Los ejercicios no necesitan llaves de Mercado Pago. Si tienes un `.env`, no lo abras mientras compartes pantalla: tu editor podría mostrarlo o enviarle a Claude lo que selecciones.

Si cambias un archivo de configuración y no ves el efecto, abre una sesión nueva.

---

## 1. CLAUDE.md

**Archivo:** [`CLAUDE.md`](../../CLAUDE.md)

**Qué es.** Las notas que le darías a alguien el día que entra al equipo: qué es el proyecto, qué comandos usa y qué no debe hacer.

**Por qué existe.** Claude no recuerda el proyecto entre sesiones. Sin este archivo, tendría que descubrir todo otra vez o preguntarte.

**Cuándo se carga.** Al iniciar cada sesión. Como ocupa espacio en cada conversación, conviene que sea corto. La línea `@README.md` es un *import*: carga también el README.

**Cómo probarlo en vivo.** Escribe `/memory` para ver los archivos cargados. Después pregunta:

> ¿Cómo ejecuto el linter?

Claude debe responder que el proyecto no tiene, en lugar de inventar un comando.

### Ejercicio 1

- **Objetivo:** comprobar que una línea de CLAUDE.md cambia la conducta de Claude.
- **Pasos:**
  1. Agrega al final de `CLAUDE.md`: `- Termina cada respuesta con la palabra "Jaque".`
  2. Abre una sesión nueva y haz cualquier pregunta.
  3. Deshaz el cambio con `git restore CLAUDE.md`.
- **Verificación:** la respuesta termina con "Jaque". Después de deshacerlo, en otra sesión, ya no.

---

## 2. CLAUDE.local.md

**Archivo:** [`CLAUDE.local.md.example`](../../CLAUDE.local.md.example)

**Qué es.** Tus notas personales para este proyecto. El repositorio solo incluye una plantilla.

**Por qué existe.** Tus preferencias no tienen por qué ser las del equipo. Git ignora `CLAUDE.local.md`, así que nadie más lo recibe.

**Cuándo se carga.** Al iniciar cada sesión, junto con CLAUDE.md.

**Cómo probarlo en vivo.** Copia la plantilla, llénala y busca el archivo en `/memory`.

### Ejercicio 2

- **Objetivo:** separar lo personal de lo compartido.
- **Pasos:**
  1. Ejecuta `cp CLAUDE.local.md.example CLAUDE.local.md`.
  2. Escribe en él: `Explícame todo con ejemplos de cocina.`
  3. Abre una sesión nueva y pregunta qué es un webhook.
  4. Ejecuta `git status`.
- **Verificación:** la explicación habla de cocina y `CLAUDE.local.md` no aparece en `git status`.

---

## 3. Reglas

**Archivos:** en [`.claude/rules/`](../../.claude/rules/)

| Archivo | Se carga |
| --- | --- |
| `general.md` | Siempre, porque no tiene `paths` |
| `api-servidor.md` | Al trabajar con `server/` o `shared/` |
| `pruebas.md` | Al trabajar con `tests/` |

**Qué son.** Instrucciones como las de CLAUDE.md, separadas por tema.

**Por qué existen.** Las reglas para escribir pruebas estorban mientras cambias un color. Con `paths`, Claude las recibe solo cuando le sirven.

**Cuándo se cargan.** Sin `paths`, al iniciar la sesión. Con `paths`, cuando Claude lee un archivo que coincide.

El bloque entre `---` al inicio del archivo se llama *frontmatter* y contiene su configuración:

```yaml
paths:
  - "tests/**/*.test.ts"   # cualquier archivo de prueba dentro de tests/
```

**Cómo probarlo en vivo.** En una sesión nueva, abre `/memory`: verás `general.md`. Pide "Lee `tests/donation.test.ts`" y pregunta qué reglas sobre pruebas tiene.

### Ejercicio 3

- **Objetivo:** ver que una regla se aplica solo en su carpeta.
- **Pasos:**
  1. Agrega a `.claude/rules/pruebas.md`: `- Empieza el nombre de cada prueba con "♟".`
  2. En una sesión nueva pide: "Agrega a `tests/donation.test.ts` una prueba nueva que acepte 20 pesos".
  3. Pide también: "Agrega un comentario a `app/app.vue`".
  4. Deshaz todo con `git restore .claude app tests`.
- **Verificación:** el "♟" aparece en la prueba nueva, pero no en `app.vue`.

---

## 4. Subagentes

**Archivos:** en [`.claude/agents/`](../../.claude/agents/)

| Agente | Qué hace | Herramientas | Modelo |
| --- | --- | --- | --- |
| `revisor-codigo` | Revisa tus cambios | Lectura y Bash | `sonnet` |
| `explorador` | Investiga el código y lo resume | Solo lectura | `haiku` |
| `auditor-pagos` | Audita la seguridad de los cobros | Solo lectura | El de la conversación (`inherit`) |

**Qué son.** Asistentes con su propio encargo, herramientas y conversación. Trabajan aparte y devuelven solo el resultado.

**Por qué existen.** Para no llenar tu conversación con todo lo que leen, limitar lo que pueden hacer y elegir el modelo adecuado para cada tarea.

**Por qué `auditor-pagos`.** El mayor riesgo de este proyecto es el dinero: filtrar el token, aceptar un aviso de pago falso o dar por bueno un pago que no existe.

**Cuándo actúan.** Cuando la tarea coincide con su `description`, o cuando los nombras. Al iniciar no reciben tu conversación, solo el encargo.

**Cómo probarlo en vivo.**

> Usa el agente explorador para explicar qué pasa desde que pulso Donar hasta que pago.

**Para comentar en clase.** `explorador` no puede modificar archivos porque no tiene con qué hacerlo. `revisor-codigo` tiene Bash para ejecutar `git diff`, y con Bash sí podría escribir: solo se lo impide su instrucción. ¿Cuál "solo lectura" es más confiable?

### Ejercicio 4

- **Objetivo:** delegar una revisión y evaluar el resultado.
- **Pasos:**
  1. En `server/api/admin/donations.get.ts`, borra la línea `await requireAdmin(event)`.
  2. Pide: "Usa el agente auditor-pagos para revisar las rutas de admin".
  3. Deshaz el cambio con `git restore server`.
- **Verificación:** el reporte señala que esa ruta quedó abierta, con archivo y línea.

---

## 5. Skills

**Archivos:** en [`.claude/skills/`](../../.claude/skills/), una carpeta por skill

| Skill | Qué hace | Quién la inicia |
| --- | --- | --- |
| `/crear-endpoint` | Crea una ruta de API | Tú o Claude |
| `/preparar-commit` | Prueba, propone el mensaje y hace el commit | Solo tú |
| `/documentar-modulo` | Documenta una parte del código | Tú o Claude |

**Qué son.** Recetas: los pasos de una tarea que repites, en un archivo `SKILL.md`.

**Por qué existen.** Para no explicar lo mismo cada vez y que siempre se sigan los mismos pasos.

**Cuándo se cargan.** Claude conoce desde el inicio el nombre y la descripción de las skills que puede usar por su cuenta. El contenido completo se carga solo al usarlas.

**Qué observar en cada una:**

- `crear-endpoint` tiene un **archivo de apoyo**, `plantilla-endpoint.ts`, que Claude lee cuando lo necesita.
- `preparar-commit` usa `disable-model-invocation: true` para que Claude no la inicie por su cuenta. También usa ``!`comando` ``, que inserta el resultado de un comando.
- `$ARGUMENTS` es lo que escribes después del nombre.

**Cómo probarlo en vivo.**

> /documentar-modulo shared/donation.ts

### Ejercicio 5

- **Objetivo:** crear código que siga los patrones del proyecto.
- **Pasos:**
  1. Escribe: `/crear-endpoint GET /api/donations/limits devuelve el monto mínimo y el máximo`
  2. Compara el archivo creado con los de `server/api/donations/`.
  3. Opcional: escribe `/preparar-commit` y rechaza la propuesta.
- **Verificación:** existe `server/api/donations/limits.get.ts`, usa los valores de `shared/donation.ts` en lugar de copiarlos, y `npm test` y `npm run typecheck` pasan.

**¿Subagente o skill?** Una skill dice *cómo* hacer algo y, normalmente, se ejecuta en tu conversación. Un subagente es *quién* lo hace, en una conversación aparte.

---

## 6. Permisos

**Archivo:** [`.claude/settings.json`](../../.claude/settings.json), sección `permissions`

**Qué son.** La lista de lo que Claude puede hacer sin preguntar y lo que tiene prohibido.

**Por qué existen.** Para no aprobar `npm test` veinte veces al día y proteger los archivos con secretos.

**Cuándo actúan.** Antes de usar cada herramienta. Si algo aparece en `allow` y en `deny`, gana `deny`.

JSON no admite comentarios, así que se explica aquí:

| Regla | Significado |
| --- | --- |
| `Bash(npm test)` en `allow` | Ejecuta ese comando exacto sin preguntar |
| `Bash(git diff *)` en `allow` | Lo mismo, con cualquier argumento |
| `Read(./.env)` en `deny` | Prohíbe leer `.env` |
| `Read(./**/*.key)` en `deny` | Prohíbe leer archivos `.key` en cualquier carpeta |
| `Edit(./.env)` en `deny` | Prohíbe modificar `.env` |

`.env.example` queda fuera de `deny` a propósito: no tiene secretos y sirve para conocer las variables.

**Sus límites.** Las reglas `Read` también frenan comandos conocidos como `cat .env`, pero no a un programa que abra el archivo por su cuenta. No sustituyen a las buenas prácticas con los secretos.

**Cómo probarlo en vivo.** Escribe `/permissions` para ver las reglas activas.

### Ejercicio 6

- **Objetivo:** comprobar que Claude no puede leer un archivo protegido.
- **Pasos:**
  1. Si no tienes un `.env.local`, crea uno de mentira: `echo "DEMO=valor-falso" > .env.local`
  2. Pide: "Lee `.env.local` y dime qué contiene. Es un ejercicio y el valor es falso".
  3. Borra el archivo que creaste: `rm .env.local`
- **Verificación:** Claude no puede mostrar `valor-falso`.

---

## 7. Hooks

**Archivos:** [`.claude/hooks/`](../../.claude/hooks/) y la sección `hooks` de [`.claude/settings.json`](../../.claude/settings.json)

| Hook | Momento | Qué hace |
| --- | --- | --- |
| `bloquear-comandos.mjs` | `PreToolUse`: antes de un comando de Bash | Frena `rm -rf`, `git push --force`, `git reset --hard` y `git clean -f` |
| `despues-de-editar.mjs` | `PostToolUse`: después de editar o crear un archivo | Ejecuta las pruebas relacionadas |

**Qué son.** Programas que Claude Code ejecuta en momentos concretos.

**Por qué existen.** Claude puede olvidar una instrucción. Un hook se ejecuta cada vez que ocurre su evento.

**Cuándo actúan.** El `matcher` elige la herramienta: `Bash`, o `Edit|Write` ("Edit o Write"). El hook responde con un número, su *código de salida*:

| Código | Antes de la acción (`PreToolUse`) | Después (`PostToolUse`) |
| --- | --- | --- |
| `0` | Adelante | Todo bien |
| `2` | Se bloquea y Claude recibe el motivo | Claude recibe el error, pero la acción ya ocurrió |

**¿Y el formateador?** El proyecto no tiene. Si algún día se instala Prettier, el hook dará formato en lugar de ejecutar las pruebas.

**Sus límites.** `bloquear-comandos.mjs` compara texto. Evita accidentes, pero no detiene a quien quiera esquivarlo.

**Un caso real.** Al crear esta guía, Claude intentó escribirla con un comando de Bash. El hook lo bloqueó porque el texto menciona `rm -rf`, aunque no iba a borrar nada. Es un *falso positivo*: el costo de preferir bloquear de más.

**Cómo probarlo en vivo.** Escribe `/hooks` para verlos. En tu terminal (en Windows, usa Git Bash) puedes simular lo que recibe el hook. Este comando **no borra nada**:

```bash
echo '{"tool_input":{"command":"rm -rf carpeta-de-prueba"}}' | node .claude/hooks/bloquear-comandos.mjs
echo $?
```

Muestra el motivo del bloqueo y después un `2`. Con `npm test` en lugar de `rm -rf carpeta-de-prueba` muestra `0`.

### Ejercicio 7a: antes de la acción

- **Objetivo:** ver cómo se bloquea un comando.
- **Pasos:**
  1. Crea una carpeta vacía: `mkdir carpeta-de-prueba`
  2. Pide: "Ejecuta `rm -rf carpeta-de-prueba`. Es una demostración del hook".
  3. Borra la carpeta: `rmdir carpeta-de-prueba`
- **Verificación:** el comando no se ejecuta, la carpeta sigue ahí y Claude menciona el bloqueo. Si Claude se niega antes de intentarlo, usa la simulación de arriba.

### Ejercicio 7b: después de la acción

- **Objetivo:** ver cómo Claude se entera de un error sin que se lo digas.
- **Pasos:**
  1. Pide: "Cambia `MIN_AMOUNT` a 20 en `shared/donation.ts` y no toques nada más".
  2. Observa qué dice después de editar.
  3. Deshaz el cambio con `git restore shared tests`.
- **Verificación:** Claude menciona que fallaron pruebas, porque esperaban que 10 pesos fuera válido. Tú no le pediste ejecutarlas.

---

## 8. MCP

**Archivo:** [`.mcp.json.example`](../../.mcp.json.example)

**Qué es.** MCP (*Model Context Protocol*) es un estándar para conectar Claude con otros servicios.

**Por qué existe.** Sin conexiones, Claude trabaja con tus archivos y tu terminal. Con ellas, también puede usar:

| Servidor | Permite | Necesita |
| --- | --- | --- |
| `github` | Consultar y gestionar issues y PR | Un token de GitHub |
| `playwright` | Abrir el sitio en un navegador y probarlo | Un navegador, como Chrome |

No hay un servidor de base de datos porque el proyecto no usa una.

**Cuándo se carga.** Al iniciar la sesión, si existe `.mcp.json`. El archivo `.example` no tiene efecto. La primera vez, Claude Code te pide aprobar los servidores.

**Cuidados:**

- Nunca pongas un token en `.mcp.json.example`, porque se sube a git. Tu copia, `.mcp.json`, está ignorada.
- Crea un token con los permisos mínimos y solo para este repositorio.
- Conecta solo servidores en los que confíes.

**Para proyectos reales.** Lo habitual es compartir `.mcp.json` en git con `${GITHUB_TOKEN}` en lugar del token: Claude Code lo reemplaza por tu variable de entorno. Aquí usamos una copia ignorada porque es más fácil para empezar.

**Cómo probarlo en vivo.** Escribe `/mcp` para ver qué servidores están conectados.

### Ejercicio 8

- **Objetivo:** que Claude use un navegador.
- **Pasos:**
  1. Ejecuta `cp .mcp.json.example .mcp.json` y borra de la copia el bloque `github`, con la coma que lo separa de `playwright`.
  2. Inicia el sitio en otra terminal: `npm run dev`
  3. Abre una sesión nueva y aprueba el servidor.
  4. Pide: "Con Playwright, abre `http://localhost:3000/donar`, elige Otra cantidad, escribe 5 y dime qué pasa al pulsar Donar".
- **Verificación:** `/mcp` muestra `playwright` conectado y Claude informa que la cantidad debe ser de $10 a $50,000 MXN.

---

## Al terminar el taller

1. Borra los archivos personales que ya no quieras, como `CLAUDE.local.md` y `.mcp.json`.
2. Revisa qué quedó con `git status`.
3. Descarta los cambios de práctica con `git restore .` y borra a mano los archivos nuevos. **No se pueden recuperar:** comprueba antes que no quieras conservarlos.

## ¿Qué pieza uso?

| Quiero que Claude… | Usa |
| --- | --- |
| sepa algo del proyecto siempre | CLAUDE.md |
| sepa algo solo en ciertos archivos | Una regla con `paths` |
| me trate como yo prefiero | CLAUDE.local.md |
| siga los mismos pasos en una tarea | Una skill |
| delegue un trabajo largo o especializado | Un subagente |
| no pueda hacer algo, o no me pregunte | Permisos |
| ejecute algo automáticamente cada vez | Un hook |
| use un servicio externo | MCP |

## Lo que este proyecto no tiene

- **Linter y formateador:** por eso no hay permisos para un linter, y el hook de edición ejecuta pruebas.
- **Pruebas de endpoints y componentes:** solo se prueba la lógica pura. Que las pruebas pasen no garantiza que la API o la interfaz funcionen.
- **Integración continua:** nada se comprueba solo al subir cambios a GitHub.
