// PLANTILLA: archivo de apoyo de la skill crear-endpoint. Nuxt no la ejecuta.
import { Payment } from 'mercadopago'
import { z } from 'zod'

// PLANTILLA: describe aquí los datos de entrada. Si el cliente también los valida, mueve el esquema a shared/
const querySchema = z.object({
  payment_id: z.string().regex(/^\d{1,20}$/),
})

export default defineEventHandler(async (event) => {
  // PLANTILLA: solo en server/api/admin/. Ya envía Cache-Control: no-store
  await requireAdmin(event)

  // PLANTILLA: en POST usa `await readBody(event)` en lugar de getQuery(event)
  const query = querySchema.safeParse(getQuery(event))
  if (!query.success) throw createError({ statusCode: 400, statusMessage: 'Invalid request' })

  const client = useMercadoPago(event)
  try {
    const payment = await new Payment(client).get({ id: query.data.payment_id })
    // PLANTILLA: devuelve solo lo necesario, nunca el pago completo
    return { status: payment.status ?? 'unknown' }
  }
  catch (error) {
    logMercadoPagoError('consultar pago', error)
    throw createError({ statusCode: 502, statusMessage: 'Payment provider error' })
  }
})
