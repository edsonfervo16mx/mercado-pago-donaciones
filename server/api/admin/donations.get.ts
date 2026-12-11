import { Payment } from 'mercadopago'
import type { AdminDonation, AdminReport } from '#shared/admin'

const PAGE_SIZE = 100
const MAX_PAGES = 50

export default defineEventHandler(async (event): Promise<AdminReport> => {
  await requireAdmin(event)

  const payments = new Payment(useMercadoPago(event))
  // Por ID, para no contar dos veces un pago si entra otro mientras se recorren las páginas
  const donations = new Map<string, AdminDonation>()
  let truncated = true

  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      const { results = [], paging } = await payments.search({
        options: { sort: 'date_created', criteria: 'desc', limit: PAGE_SIZE, offset: page * PAGE_SIZE },
      })
      for (const payment of results) {
        const donation = toAdminDonation(payment as RawPayment)
        if (donation) donations.set(donation.id, donation)
      }
      if (!results.length || (page + 1) * PAGE_SIZE >= (paging?.total ?? 0)) {
        truncated = false
        break
      }
    }
  }
  catch (error) {
    logMercadoPagoError('listar pagos', error)
    throw createError({ statusCode: 502, statusMessage: 'Payment provider error' })
  }

  const now = toMexicoDate(new Date())
  return {
    today: now.day,
    updatedAt: now.time,
    truncated,
    donations: [...donations.values()].sort((a, b) => `${b.day} ${b.time}`.localeCompare(`${a.day} ${a.time}`)),
  }
})
