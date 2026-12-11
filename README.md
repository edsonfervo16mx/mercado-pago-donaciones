# Fundación VENTURA: landing de donaciones

Especificación del proyecto para Claude Code. Léela completa antes de escribir código.

**Estado:** fases 1 a 5 terminadas con credenciales de prueba. La [fase 6](#9-plan-de-trabajo) (producción) empieza solo cuando el usuario la pida.

## 1. Objetivo

Sitio web donde cualquier persona puede conocer a la Fundación VENTURA y donarle en pesos mexicanos (MXN) con Mercado Pago. La fundación lleva el ajedrez a niñas y niños, y las donaciones pagan:

- cursos de ajedrez
- tableros y piezas
- libros de ajedrez
- capacitación

**Flujo principal:**

1. El donante entra a la landing (`/`) y pulsa **Donar**.
2. En `/donar` elige **$50**, **$100**, **$200** u **Otra cantidad**.
3. Pulsa **Continuar** y el servidor crea la preferencia de pago.
4. Paga en Mercado Pago (Checkout Pro).
5. Regresa a `/donar/gracias`, que muestra el resultado real del pago.

**Fuera de alcance en esta versión:** cuentas de usuario, base de datos, donaciones recurrentes, correos y recibos deducibles. Los donativos se consultan en [`/admin`](#panel-admin), con datos de Mercado Pago.

## 2. Reglas obligatorias

1. **El Access Token solo vive en el servidor.** Nunca en código de cliente, en `runtimeConfig.public`, en logs ni en git.
2. **Nunca pidas las llaves en el chat ni las escribas en el código.** El usuario las pone en `.env`.
3. **El servidor valida el monto**, aunque el formulario ya lo haya validado.
4. **Los parámetros de la URL de regreso no prueban un pago.** El estado se consulta siempre a la API de Mercado Pago.
5. **Solo credenciales de prueba** hasta que el usuario pida pasar a producción.
6. **No inventes datos de la fundación** (cifras, testimonios, dirección, registro fiscal). Si falta algo, deja un texto provisional visible y avísale al usuario.
7. Textos de la interfaz en español de México; código y nombres de archivos en inglés.

## 3. Tecnología

| Pieza | Elección |
| --- | --- |
| Runtime | Node 24 (`^24.15.0`, lo exige Nuxt) y npm |
| Framework | Nuxt 4 con TypeScript; las rutas de `server/` son el backend |
| Estilos | Tailwind CSS 4 con `@tailwindcss/vite` |
| Pagos | Checkout Pro con **Preferences API**, SDK `mercadopago` 3 |
| Validación | `zod` 4 |
| Pruebas | `vitest` |

La documentación de Mercado Pago ahora también muestra Checkout Pro con Orders API. No mezcles ambas: usa las páginas de [Checkout Pro con Preferences](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro-preferences/create-payment-preference).

## 4. Instalación

El inicializador de Nuxt trae su propio `README.md`, así que se genera en una carpeta temporal para no sobrescribir este:

```bash
npx nuxi@latest init tmp-nuxt --template minimal --packageManager npm --no-install --no-gitInit
rsync -a --exclude README.md tmp-nuxt/ ./ && rm -rf tmp-nuxt
npm install
npm install mercadopago zod tailwindcss @tailwindcss/vite
npm install -D vitest typescript vue-tsc
git init
```

Antes del primer commit, confirma que `.gitignore` excluya `.env` pero no `.env.example`.

`nuxt.config.ts`:

```ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  // Conserva el compatibilityDate que generó el inicializador
  css: ['~/assets/css/main.css'],
  app: { head: { htmlAttrs: { lang: 'es-MX' } } },
  runtimeConfig: {
    mpAccessToken: '',
    mpWebhookSecret: '',
    public: { siteUrl: 'http://localhost:3000' },
  },
  vite: {
    plugins: [tailwindcss()],
    server: { allowedHosts: ['.trycloudflare.com'] }, // túnel de desarrollo
  },
})
```

`app/assets/css/main.css` empieza con `@import "tailwindcss";`. No se necesita `tailwind.config.js`: los colores y fuentes van en `@theme`.

## 5. Variables de entorno

Crea `.env.example` (sin valores) y `.env` (con valores, nunca en git):

```bash
NUXT_MP_ACCESS_TOKEN=          # Access Token de prueba. Secreto.
NUXT_MP_WEBHOOK_SECRET=        # Clave secreta de Webhooks. Secreta.
NUXT_PUBLIC_SITE_URL=          # URL pública sin diagonal final
NUXT_ADMIN_PASSWORD=           # Contraseña de /admin, 12 caracteres o más, con letras. Secreta.
```

- Nuxt asigna estas variables a `runtimeConfig` por su nombre; léelas con `useRuntimeConfig(event)`.
- La **Public Key** no se usa en este flujo, porque el pago ocurre en el sitio de Mercado Pago. Solo haría falta para poner el formulario de tarjeta dentro de nuestra página.
- La clave de Webhooks está en [Tus integraciones](https://www.mercadopago.com.mx/developers/panel/app) > tu aplicación > Webhooks > Configurar notificaciones.

## 6. Estructura

```text
app/
  app.vue
  assets/css/main.css
  components/            # AppHeader, HeroSection, ImpactSection, DonateCta, AppFooter, DonationForm
  pages/
    index.vue            # landing
    donar/index.vue      # elegir monto
    donar/gracias.vue    # resultado del pago
    admin.vue            # panel de donaciones
  components/admin/      # acceso, gráficas y tablas del panel
server/
  api/donations/index.post.ts        # crea la preferencia
  api/donations/status.get.ts        # consulta el pago
  api/webhooks/mercadopago.post.ts   # recibe notificaciones
  api/admin/             # login, logout y donations
  utils/admin.ts         # contraseña y sesión
  utils/donations.ts     # convierte pagos en donativos
  utils/mercadopago.ts               # cliente del SDK
shared/
  donation.ts            # montos, límites y esquema zod (cliente y servidor)
  admin.ts               # balance, periodos y CSV del panel
tests/
```

Importa con `#shared/donation`: Nuxt solo autoimporta `shared/utils` y `shared/types`.

## 7. Diseño y páginas

**Estilo:** cálido, confiable y alegre, con el ajedrez como motivo (tablero, piezas) sin recargar. Paleta inicial, ajustable:

| Uso | Color |
| --- | --- |
| Fondo crema | `#FBF6EC` |
| Texto y casillas oscuras | `#1F2A44` |
| Botón Donar | `#B8431F`, con texto blanco |
| Acento dorado | `#E9B44C`, solo decorativo |

Diseño para móvil primero (desde 360 px), navegable con teclado, foco visible, contraste WCAG AA y respeto a `prefers-reduced-motion`. Usa ilustraciones SVG propias hasta tener fotos autorizadas.

### Landing `/`

1. **Encabezado:** nombre de la fundación y botón **Donar**.
2. **Hero:** `h1` "Fundación VENTURA", subtítulo "Cada jugada abre un futuro. Llevamos el ajedrez a más niñas y niños.", botón **Donar ahora** hacia `/donar` e ilustración de ajedrez.
3. **En qué se usa tu donativo:** cuatro tarjetas (cursos, tableros, libros, capacitación).
4. **Cómo donar:** elige un monto, paga en Mercado Pago, recibe la confirmación.
5. **Llamado final** con botón **Donar ahora**.
6. **Pie:** nombre y contacto (provisional).

Incluye título, descripción y etiquetas Open Graph.

### Donación `/donar`

- Opciones **$50**, **$100**, **$200** y **Otra cantidad**, como grupo de `radio`. $100 seleccionado al entrar.
- "Otra cantidad" muestra un campo en pesos con teclado numérico.
- Montos: enteros de **$10 a $50,000 MXN** (límites provisionales, definidos en `shared/donation.ts`).
- El botón muestra el monto: "Donar $100 MXN". Se deshabilita mientras procesa.
- Los errores aparecen junto al campo. Si falla el servidor, se conserva el monto y se puede reintentar.

### Resultado `/donar/gracias`

Mercado Pago regresa aquí en todos los casos. La página consulta `/api/donations/status` y muestra:

| Estado | Mensaje |
| --- | --- |
| `approved` | Agradecimiento con el monto donado |
| `pending`, `in_process` | "Tu donativo está en proceso" |
| `rejected`, `cancelled` | "No se pudo completar" y botón para reintentar |
| Sin pago o no verificable | Mensaje neutro y enlace a `/donar` |

### Panel `/admin`

Muestra balance, gráficas, lista de operaciones y descarga CSV, por periodo. Si falta `NUXT_ADMIN_PASSWORD`, queda cerrado.

- **Datos:** se leen de Mercado Pago en cada visita. Un pago cuenta como donativo si su descripción es `DONATION_TITLE`; si cambias ese texto, el panel deja de ver los anteriores.
- **Balance:** neto = donado − devoluciones − comisiones e impuestos. Solo cuentan los pagos aprobados, devueltos y con contracargo, en la fecha del pago original.
- **Seguridad:** toda ruta nueva de `server/api/admin/` debe empezar con `await requireAdmin(event)`. La sesión dura 8 horas y se cierra al cambiar la contraseña. El panel no muestra datos personales del donante.

## 8. Integración con Mercado Pago

### `POST /api/donations`

Recibe `{ "amount": 100 }`. Si el monto no es válido responde `400`; si falla Mercado Pago, `502` con un mensaje genérico. Si todo va bien crea la preferencia y responde `{ "checkoutUrl": preference.init_point }`. El cliente redirige con `navigateTo(checkoutUrl, { external: true })`.

Cuerpo de la preferencia:

```ts
{
  items: [{
    id: 'donativo',
    title: 'Donativo a Fundación VENTURA',
    quantity: 1,
    unit_price: amount,
    currency_id: 'MXN',
  }],
  external_reference: crypto.randomUUID(),
  back_urls: {
    success: `${siteUrl}/donar/gracias`,
    pending: `${siteUrl}/donar/gracias`,
    failure: `${siteUrl}/donar/gracias`,
  },
  auto_return: 'approved',
  notification_url: `${siteUrl}/api/webhooks/mercadopago`,
}
```

`auto_return` y `notification_url` solo se envían si `siteUrl` es `https`. `notification_url` tiene prioridad sobre la URL del panel. Para que el panel también funcione, configura allí la URL en **Modo productivo** con el evento **Pagos (legacy)**, incluso con credenciales de prueba: esos pagos llegan con `live_mode: true`.

### `GET /api/donations/status`

Recibe el `payment_id` y el `external_reference` que Mercado Pago agrega a la URL de regreso. Consulta el pago con el SDK y comprueba que el `external_reference` coincida; si no, responde `404`. Devuelve únicamente `{ status, amount }`, sin datos del pagador.

### `POST /api/webhooks/mercadopago`

1. Si el tipo no es `payment`, responde `200` y termina.
2. Valida la firma con el SDK. Si no es válida, responde `401`.
3. Consulta el pago por su ID y registra solo ID, estado y monto.
4. Responde `200` en menos de 22 segundos. Si la consulta falla, responde `500` para que Mercado Pago reintente. Un aviso repetido no debe causar problemas.

```ts
WebhookSignatureValidator.validate({ // lanza InvalidWebhookSignatureError
  xSignature: getHeader(event, 'x-signature'),
  xRequestId: getHeader(event, 'x-request-id'),
  dataId: getQuery(event)['data.id'] as string,
  secret: config.mpWebhookSecret,
})
```

- Si `mpWebhookSecret` está vacío, responde `500`: nunca aceptes avisos sin validar.
- **No uses `toleranceSeconds`.** En `mercadopago` 3.7.0 el SDK interpreta `ts` en segundos, pero el ejemplo de la documentación lo trae en milisegundos, así que rechazaría avisos legítimos.

### Probar en local

Mercado Pago pide no usar dominios locales en `back_urls`, y los webhooks requieren HTTPS. Usa un túnel ([cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/)):

```bash
npm run dev                                        # terminal 1
cloudflared tunnel --url http://localhost:3000     # terminal 2
```

Copia la URL `https://….trycloudflare.com` a `NUXT_PUBLIC_SITE_URL` y reinicia `npm run dev`. La URL cambia cada vez que abres el túnel.

Paga en una ventana de incógnito con una **cuenta de prueba de comprador** (Tus integraciones > tu aplicación > Cuentas de prueba). No uses tu cuenta real. Tarjetas, con vencimiento `11/30`:

| Tarjeta | Número | CVV |
| --- | --- | --- |
| Mastercard crédito | 5474 9254 3267 0366 | 123 |
| Visa crédito | 4075 5957 1648 3764 | 123 |

El nombre del titular define el resultado: `APRO` aprobado, `CONT` pendiente, `FUND` fondos insuficientes, `OTHE` rechazado. Si una tarjeta falla, revisa las vigentes en la [guía de compras de prueba](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro-preferences/integration-test/test-purchases).

## 9. Plan de trabajo

Al cerrar cada fase, ejecuta `npm run build` y `npx nuxi typecheck`, y muéstrale el resultado al usuario.

- [x] **Fase 1, base:** Nuxt, Tailwind, `.env.example` y `.gitignore`. *Lista cuando* el sitio abre en `localhost:3000` con estilos de Tailwind.
- [x] **Fase 2, landing:** todas las secciones. *Lista cuando* se ve bien a 360, 768 y 1280 px y los botones llevan a `/donar`.
- [x] **Fase 3, donación:** formulario y `shared/donation.ts` con pruebas. *Lista cuando* rechaza vacío, 9, 50001, decimales y texto, y acepta 10, 50 y 50000.
- [x] **Fase 4, pagos:** preferencia, estado y página de resultado. Requiere las llaves en `.env`. *Lista cuando* los pagos con `APRO`, `CONT` y `OTHE` muestran su mensaje correcto, y alterar la URL de regreso no muestra un pago falso. Nota: `CONT` solo se probó con una respuesta simulada.
- [x] **Fase 5, webhook:** *Lista cuando* un pago de prueba llega y se registra, y una firma falsa recibe `401`.
- [ ] **Fase 6, producción:** solo cuando el usuario la pida. Hosting con HTTPS, credenciales productivas, webhook en modo productivo, límite de solicitudes en `POST /api/donations`, aviso de privacidad revisar que el límite de intentos de `/admin` sirva en el hosting (vive en memoria) y un donativo real pequeño.

## 10. Pendientes del usuario

Ninguno bloquea las fases 1 a 3.

| Dato | Se necesita en |
| --- | --- |
| Access Token de prueba en `.env` | Fase 4 |
| Clave secreta de Webhooks en `.env` | Fase 5 |
| Contraseña `NUXT_ADMIN_PASSWORD` en `.env` | Panel `/admin` |
| Monto mínimo y máximo definitivos | Fase 6 |
| Logo, colores, fotos autorizadas y datos de contacto | Fase 6 |
| Dominio, hosting y aviso de privacidad | Fase 6 |
