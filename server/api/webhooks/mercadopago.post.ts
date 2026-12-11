import { InvalidWebhookSignatureError, MPNotFoundError, Payment, WebhookSignatureValidator } from 'mercadopago'

// Responder 2xx le dice a Mercado Pago que no reintente; cualquier otro código, que vuelva a avisar.
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  // Otros avisos (órdenes de compra, IPN antiguo) no nos interesan
  if (query.type !== 'payment') return { received: true }

  const { mpWebhookSecret } = useRuntimeConfig(event)
  if (!mpWebhookSecret) {
    console.error('[webhook] Falta NUXT_MP_WEBHOOK_SECRET')
    throw createError({ statusCode: 500, statusMessage: 'Webhook not configured' })
  }

  const paymentId = String(query['data.id'] ?? '')
  try {
    // Sin toleranceSeconds: el SDK espera `ts` en segundos y Mercado Pago puede enviarlo en milisegundos
    WebhookSignatureValidator.validate({
      xSignature: getHeader(event, 'x-signature'),
      xRequestId: getHeader(event, 'x-request-id'),
      dataId: paymentId,
      secret: mpWebhookSecret,
    })
  }
  catch (error) {
    if (!(error instanceof InvalidWebhookSignatureError)) throw error
    console.warn(`[webhook] Firma inválida: ${error.reason}`)
    throw createError({ statusCode: 401, statusMessage: 'Invalid signature' })
  }

  if (!/^\d{1,20}$/.test(paymentId)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid payment id' })
  }

  const client = useMercadoPago(event)
  try {
    const payment = await new Payment(client).get({ id: paymentId })
    console.info(`[webhook] Pago ${payment.id}: ${payment.status}, ${payment.transaction_amount} ${payment.currency_id}`)
  }
  catch (error) {
    if (error instanceof MPNotFoundError) {
      // Firma válida pero el pago no existe, como en "Simular notificación": reintentar no ayuda
      console.warn(`[webhook] Pago ${paymentId} no encontrado`)
    }
    else {
      logMercadoPagoError('consultar pago del webhook', error)
      throw createError({ statusCode: 500, statusMessage: 'Payment lookup failed' })
    }
  }
  return { received: true }
})
