import { MPNotFoundError, Payment } from 'mercadopago'
import { z } from 'zod'

const querySchema = z.object({
  payment_id: z.string().regex(/^\d{1,20}$/),
  external_reference: z.uuid(),
})

// Los datos de la URL no prueban un pago: aquí se confirma con Mercado Pago.
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const notFound = () => createError({ statusCode: 404, statusMessage: 'Payment not found' })
  const query = querySchema.safeParse(getQuery(event))
  if (!query.success) throw notFound()

  const client = useMercadoPago(event)
  const payment = await new Payment(client).get({ id: query.data.payment_id }).catch((error) => {
    if (error instanceof MPNotFoundError) throw notFound()
    logMercadoPagoError('consultar pago', error)
    throw createError({ statusCode: 502, statusMessage: 'Payment provider error' })
  })

  if (payment.external_reference !== query.data.external_reference) throw notFound()
  return { status: payment.status ?? 'unknown', amount: payment.transaction_amount ?? 0 }
})
