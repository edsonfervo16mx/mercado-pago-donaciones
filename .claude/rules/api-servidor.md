---
# Con `paths`, la regla se carga solo cuando Claude trabaja con archivos que coinciden.
paths:
  - "server/**/*.ts"
  - "shared/**/*.ts"
---

# Reglas de la API

## Rutas (`server/api/`)

- El nombre del archivo define la ruta y el método: `donations/status.get.ts` es `GET /api/donations/status`.
- Valida toda entrada con `safeParse` de zod.
- Responde a los errores con `createError`, con `statusMessage` corto y en inglés.
- Cada ruta nueva de `server/api/admin/` empieza con `await requireAdmin(event)`.
- Devuelve solo los campos necesarios, nunca los datos personales del donante.
- Si la respuesta depende de un pago o de la sesión, envía `Cache-Control: no-store`.

## Mercado Pago

- Crea el cliente con `useMercadoPago(event)`.
- Registra los fallos con `logMercadoPagoError`. El error completo puede traer datos del pago.
- Si Mercado Pago falla, responde `502`. El webhook es la excepción: responde `500` para que reintente.
- Lee la configuración con `useRuntimeConfig(event)`, no con `process.env`.

## Código compartido (`shared/`)

- Solo lógica pura: sin secretos, sin red y sin APIs de Nuxt. Este código llega al navegador.
- Desde `app/` y `server/api/` se importa con `#shared/...`.
- En los archivos que se prueban con vitest, usa rutas relativas: vitest no conoce `#shared`.
