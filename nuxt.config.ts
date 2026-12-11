import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'es-MX' },
      title: 'Fundación VENTURA',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
  // Los valores llegan de las variables NUXT_* (ver .env.example)
  runtimeConfig: {
    mpAccessToken: '',
    mpWebhookSecret: '',
    adminPassword: '',
    public: { siteUrl: 'http://localhost:3000' },
  },
  routeRules: {
    '/admin': {
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Frame-Options': 'DENY' },
    },
  },
  // Sin esto, Nitro empaqueta el SDK a medias y falla al importar sus archivos internos
  nitro: { externals: { inline: ['mercadopago'] } },
  vite: {
    plugins: [tailwindcss()],
    server: { allowedHosts: ['.trycloudflare.com'] }, // túnel de desarrollo
  },
})
