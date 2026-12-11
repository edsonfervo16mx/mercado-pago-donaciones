import type { H3Event } from 'h3'
import { MercadoPagoConfig, MercadoPagoError } from 'mercadopago'

export function useMercadoPago(event: H3Event): MercadoPagoConfig {
  const { mpAccessToken } = useRuntimeConfig(event)
  if (!mpAccessToken) {
    console.error('[mercadopago] Falta NUXT_MP_ACCESS_TOKEN')
    throw createError({ statusCode: 500, statusMessage: 'Payments not configured' })
  }
  return new MercadoPagoConfig({ accessToken: mpAccessToken, options: { timeout: 8000, maxRetries: 1 } })
}

/** Registra el fallo sin volcar el error completo, que puede incluir datos del pago. */
export function logMercadoPagoError(action: string, error: unknown) {
  const detail = error instanceof MercadoPagoError
    ? `${error.name}: ${error.message}`
    : error instanceof Error ? error.name : 'error desconocido'
  console.error(`[mercadopago] ${action}: ${detail}`)
}
