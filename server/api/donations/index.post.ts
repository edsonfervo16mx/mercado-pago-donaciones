import { Preference } from 'mercadopago'
import { DONATION_TITLE, donationSchema } from '#shared/donation'

export default defineEventHandler(async (event) => {
  const body = donationSchema.safeParse(await readBody(event))
  if (!body.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid amount' })
  }

  const siteUrl = useRuntimeConfig(event).public.siteUrl.replace(/\/+$/, '')
  const returnUrl = `${siteUrl}/donar/gracias`
  const client = useMercadoPago(event)

  try {
    const preference = await new Preference(client).create({
      body: {
        items: [{
          id: 'donativo',
          title: DONATION_TITLE,
          quantity: 1,
          unit_price: body.data.amount,
          currency_id: 'MXN',
        }],
        external_reference: crypto.randomUUID(),
        back_urls: { success: returnUrl, pending: returnUrl, failure: returnUrl },
        // Mercado Pago necesita una URL pública para el regreso automático y los avisos
        ...(siteUrl.startsWith('https://') && {
          auto_return: 'approved',
          notification_url: `${siteUrl}/api/webhooks/mercadopago`,
        }),
      },
    })
    if (!preference.init_point) throw new Error('Preference without init_point')
    return { checkoutUrl: preference.init_point }
  }
  catch (error) {
    logMercadoPagoError('crear preferencia', error)
    throw createError({ statusCode: 502, statusMessage: 'Payment provider error' })
  }
})
