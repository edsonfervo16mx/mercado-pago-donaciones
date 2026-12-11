# Claude Code en este proyecto

Guía rápida de la carpeta `.claude/` y los demás archivos que configuran Claude Code: qué contiene cada uno, para qué sirve y cómo lo procesa Claude Code.

- Para practicar, usa la [guía del taller](docs/claude-code/GUIA.md), que tiene demostraciones y ejercicios.
- Para conocer el sitio de donaciones, lee el [README](README.md).

## Mapa de archivos

```text
mercado-pago-donaciones/
├── CLAUDE.md                        Contexto del proyecto
├── CLAUDE.local.md.example          Plantilla de notas personales
├── .mcp.json.example                Plantilla de conexiones externas
└── .claude/
    ├── settings.json                Permisos y hooks
    ├── rules/                       Instrucciones por tema
    │   ├── general.md
    │   ├── api-servidor.md
    │   └── pruebas.md
    ├── agents/                      Subagentes
    │   ├── revisor-codigo.md
    │   ├── explorador.md
    │   └── auditor-pagos.md
    ├── skills/                      Procedimientos reutilizables
    │   ├── crear-endpoint/
    │   │   ├── SKILL.md
    │   │   └── plantilla-endpoint.ts
    │   ├── preparar-commit/
    │   │   └── SKILL.md
    │   └── documentar-modulo/
    │       └── SKILL.md
    └── hooks/                       Scripts automáticos
        ├── bloquear-comandos.mjs
        └── despues-de-editar.mjs
```

Claude Code reconoce por su nombre `settings.json`, `rules/`, `agents/` y `skills/`. En cambio, `hooks/` es solo una carpeta ordenada: sus scripts funcionan porque `settings.json` indica su ruta.

## Cómo lo procesa Claude Code

### Al iniciar la sesión

| Qué | Cómo se carga |
| --- | --- |
| `settings.json` | Se aplican los permisos y se registran los hooks |
| `CLAUDE.md` y `CLAUDE.local.md` | Completos, con los archivos que importan con `@` |
| Reglas sin `paths` | Completas |
| Subagentes y skills | Solo el nombre y la descripción |
| `.mcp.json` | Se conectan sus servidores, si los apruebas |

### Durante la conversación

Ejemplo: pides "cambia el monto mínimo a 20 pesos".

1. Claude lee `shared/donation.ts`. Como está en `shared/`, se carga la regla `api-servidor.md`.
2. Claude pide editar el archivo. Claude Code consulta los **permisos**: si no está autorizado, te pregunta.
3. Se hace el cambio.
4. Se ejecuta el hook **PostToolUse**, que corre las pruebas relacionadas.
5. Dos pruebas fallan, porque esperan que $10 sea válido. Claude recibe el error y puede corregirlo.

Si Claude ejecuta un comando de Bash, antes actúa también el hook **PreToolUse**, que puede bloquearlo.

### Instrucciones y controles

| Tipo | Piezas | Quién los cumple |
| --- | --- | --- |
| Instrucciones | `CLAUDE.md`, reglas, subagentes, skills | Claude las interpreta y puede equivocarse |
| Controles | Permisos, hooks | Claude Code los aplica siempre |

Si algo no debe ocurrir nunca, no basta con una instrucción: usa un control.

## La carpeta `.claude/`

### `settings.json`: permisos y hooks

[Ver archivo](.claude/settings.json)

| Sección | Qué contiene en este proyecto |
| --- | --- |
| `permissions.allow` | Comandos que no piden permiso: pruebas, typecheck, build y consultas de git |
| `permissions.deny` | Archivos prohibidos: `.env`, `.mcp.json`, `secrets/` y llaves `.pem` y `.key` |
| `hooks` | Qué script se ejecuta y en qué momento |

**Cómo se procesa:** antes de usar una herramienta, Claude Code busca primero en `deny` y después en `allow`. Si la acción no aparece en ninguna, normalmente te pregunta.

Cada permiso se escribe como `Herramienta(qué)`:

```text
Bash(npm test)       ese comando exacto
Bash(git diff *)     ese comando con cualquier argumento
Read(./.env)         ese archivo
```

Para tus permisos personales, usa `.claude/settings.local.json`, que no se sube a git.

### `rules/`: instrucciones por tema

| Archivo | Cuándo se carga | Qué indica |
| --- | --- | --- |
| [general.md](.claude/rules/general.md) | Siempre | Idioma, cambios pequeños y cuidado con los secretos |
| [api-servidor.md](.claude/rules/api-servidor.md) | Al trabajar en `server/` o `shared/` | Validación, errores y uso de Mercado Pago |
| [pruebas.md](.claude/rules/pruebas.md) | Al trabajar en `tests/` | Cómo escribir pruebas con vitest |

**Cómo se procesan:** si la regla tiene `paths`, se carga cuando Claude lee un archivo que coincide. Si no, se carga al iniciar.

```yaml
---
paths:
  - "tests/**/*.test.ts"
---
```

El bloque entre `---` se llama *frontmatter*: es la configuración del archivo. Lo que sigue es el texto que recibe Claude.

### `agents/`: subagentes

Asistentes especializados que trabajan en una conversación aparte y devuelven un resultado.

| Archivo | Para qué sirve | Herramientas | Modelo |
| --- | --- | --- | --- |
| [revisor-codigo.md](.claude/agents/revisor-codigo.md) | Revisar cambios antes del commit | `Read`, `Grep`, `Glob`, `Bash` | `sonnet` |
| [explorador.md](.claude/agents/explorador.md) | Investigar el código y resumirlo | `Read`, `Grep`, `Glob` | `haiku` |
| [auditor-pagos.md](.claude/agents/auditor-pagos.md) | Auditar cobros, webhook y acceso a `/admin` | `Read`, `Grep`, `Glob` | `inherit` |

**Cómo se procesan:**

1. Claude compara tu petición con la `description` de cada agente. También puedes nombrarlo: "Usa el agente explorador para…".
2. Le envía un encargo. El agente no ve tu conversación.
3. El agente trabaja con sus herramientas y su modelo.
4. Claude recibe el resultado y te lo explica.

| Campo | Función |
| --- | --- |
| `name` | Identifica al agente |
| `description` | Le dice a Claude cuándo usarlo |
| `tools` | Limita sus herramientas. Sin este campo, las hereda de la conversación |
| `model` | Elige el modelo. `inherit` usa el mismo de la conversación |

El texto después del frontmatter es el *prompt de sistema*: sus instrucciones de trabajo.

### `skills/`: procedimientos reutilizables

Los pasos de una tarea frecuente. Cada skill es una carpeta con un archivo `SKILL.md`.

| Skill | Para qué sirve | Quién la inicia |
| --- | --- | --- |
| [/crear-endpoint](.claude/skills/crear-endpoint/SKILL.md) | Crear una ruta de API a partir de una [plantilla](.claude/skills/crear-endpoint/plantilla-endpoint.ts) | Tú o Claude |
| [/preparar-commit](.claude/skills/preparar-commit/SKILL.md) | Probar los cambios, proponer el mensaje y hacer el commit | Solo tú |
| [/documentar-modulo](.claude/skills/documentar-modulo/SKILL.md) | Documentar una parte del código | Tú o Claude |

**Cómo se procesan:**

1. Escribes `/nombre`, o Claude la elige por su `description`.
2. Claude Code reemplaza `$ARGUMENTS` por lo que escribiste después del nombre.
3. Ejecuta los comandos escritos como ``!`comando` `` y pone su resultado en el texto.
4. Claude recibe el `SKILL.md` completo y sigue los pasos. Lee los archivos de apoyo solo si los necesita.

| Campo | Función |
| --- | --- |
| `name` | Nombre de la skill |
| `description` | Le dice a Claude cuándo usarla |
| `argument-hint` | Te muestra qué escribir después del nombre |
| `disable-model-invocation` | Con `true`, solo una persona puede iniciarla |

### `hooks/`: scripts automáticos

| Archivo | Momento | Qué hace |
| --- | --- | --- |
| [bloquear-comandos.mjs](.claude/hooks/bloquear-comandos.mjs) | `PreToolUse`: antes de un comando de Bash | Bloquea `rm -rf`, `git push --force`, `git reset --hard` y `git clean -f` |
| [despues-de-editar.mjs](.claude/hooks/despues-de-editar.mjs) | `PostToolUse`: después de editar o crear un archivo | Ejecuta las pruebas relacionadas. Si algún día se instala Prettier, dará formato en su lugar |

**Cómo se procesan:**

1. Ocurre un evento y Claude Code busca en `settings.json` los hooks cuyo `matcher` coincide con la herramienta.
2. Ejecuta el script y le envía los datos en JSON:

   ```json
   { "tool_name": "Bash", "tool_input": { "command": "npm test" } }
   ```

3. El script responde con un código de salida:

   | Código | En `PreToolUse` | En `PostToolUse` |
   | --- | --- | --- |
   | `0` | La acción continúa | Todo bien |
   | `2` | La acción se bloquea y Claude recibe el motivo | Claude recibe el error; la acción ya se hizo |

`bloquear-comandos.mjs` compara texto: evita accidentes, pero no es una barrera de seguridad.

## Los archivos fuera de `.claude/`

| Archivo | Para qué sirve | Cómo se procesa |
| --- | --- | --- |
| [CLAUDE.md](CLAUDE.md) | Describe el proyecto, sus comandos y lo que nunca se debe hacer | Se carga completo en cada sesión. Su línea `@README.md` importa la especificación |
| [CLAUDE.local.md.example](CLAUDE.local.md.example) | Plantilla para tus preferencias | No tiene efecto hasta que la copias como `CLAUDE.local.md` |
| [.mcp.json.example](.mcp.json.example) | Plantilla para conectar GitHub y Playwright | No tiene efecto hasta que la copias como `.mcp.json` |

Git ignora las dos copias, porque son personales o pueden contener tokens.

## Cómo ver qué está activo

Escribe estos comandos dentro de Claude Code:

| Comando | Muestra |
| --- | --- |
| `/memory` | Los archivos de instrucciones cargados |
| `/permissions` | Los permisos |
| `/hooks` | Los hooks |
| `/mcp` | Los servidores externos |
| `/` | Los comandos y skills disponibles |

Si un cambio no se refleja, abre una sesión nueva.

## Usar esta configuración en otro proyecto

1. Copia `.claude/` y `CLAUDE.md`.
2. Reescribe `CLAUDE.md` con los comandos y reglas de tu proyecto.
3. Cambia los `paths` y el contenido de `rules/`.
4. Ajusta los comandos de `permissions.allow` en `settings.json`.
5. Conserva `bloquear-comandos.mjs`, que sirve en cualquier proyecto con Node. Adapta `despues-de-editar.mjs` a tus pruebas o tu formateador.
6. Revisa los agentes y las skills. `explorador` y `revisor-codigo` necesitan pocos cambios; `auditor-pagos` y `crear-endpoint` son específicos de este sitio.
7. Agrega a tu `.gitignore` las [líneas de Claude Code](.gitignore) de este proyecto.
