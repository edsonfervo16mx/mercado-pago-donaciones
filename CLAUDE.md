<!-- CLAUDE.md: Claude Code lo lee al iniciar cada sesión en este repositorio.
     Va aquí lo que siempre debe saber. Lo específico de una carpeta va en .claude/rules/.
     Estos comentarios son para las personas: Claude Code los quita antes de cargar el archivo. -->

# Fundación VENTURA: donaciones

Sitio web para donar en pesos mexicanos (MXN) con Mercado Pago (Checkout Pro). Incluye un panel privado en `/admin`. No hay base de datos: los donativos se leen de Mercado Pago.

<!-- Un @import agrega el contenido de otro archivo. El README es la especificación del proyecto. -->

Especificación completa: @README.md

## Stack

- Node 24 y npm
- Nuxt 4, Vue 3 y TypeScript
- Tailwind CSS 4 (sin `tailwind.config.js`)
- SDK `mercadopago` 3, con Preferences API
- `zod` 4 para validar y `vitest` para probar

## Comandos

| Comando | Para qué |
| --- | --- |
| `npm run dev` | Servidor local en `http://localhost:3000` |
| `npm test` | Todas las pruebas |
| `npx vitest run tests/donation.test.ts` | Un solo archivo de pruebas |
| `npm run typecheck` | Revisar los tipos |
| `npm run build` | Compilar para producción |

No hay linter ni formateador. No inventes `npm run lint` ni `npm run format`.

## Estructura

```text
app/       Interfaz: páginas y componentes Vue
server/    API: rutas en api/ y funciones compartidas en utils/
shared/    Lógica pura que usan el cliente y el servidor
tests/     Pruebas de vitest
```

## Convenciones

<!-- Detectadas en el código. Las de API y pruebas están en .claude/rules/. -->

- Código y nombres de archivos del proyecto en inglés. Textos de interfaz y comentarios en español de México.
- TypeScript sin punto y coma, comillas simples y sangría de 2 espacios.
- `else` y `catch` empiezan en su propia línea, después de la llave de cierre.
- Componentes con `<script setup lang="ts">`.
- Los comentarios explican por qué, no qué hace el código.
- Los montos, límites y esquemas viven en `shared/donation.ts`. No los repitas.

## Antes de terminar una tarea

1. Ejecuta `npm test` y `npm run typecheck`.
2. Informa el resultado real, también si algo falla.

## Nunca hacer

- Leer, mostrar o modificar `.env`. Para conocer las variables, usa `.env.example`.
- Exponer el Access Token en el cliente, en `runtimeConfig.public` o en los logs.
- Dar por hecho un pago por los parámetros de la URL: siempre se consulta a Mercado Pago.
- Aceptar un webhook sin validar su firma.
- Usar credenciales productivas, salvo que el usuario pida la fase 6.
- Cambiar `DONATION_TITLE`: el panel dejaría de ver los donativos anteriores.
- Inventar datos de la fundación.
- Hacer commit o push si el usuario no lo pidió.
