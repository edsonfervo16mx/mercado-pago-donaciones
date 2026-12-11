import type { AdminDonation } from '../../shared/admin'
import { DONATION_TITLE } from '../../shared/donation'

interface Charge {
  type?: string
  amounts?: { original?: number, refunded?: number }
  accounts?: { from?: string }
}

/** Los campos que usamos de un pago. El SDK no declara `charges_details`. */
export interface RawPayment {
  id?: string | number
  description?: string
  currency_id?: string
  status?: string
  payment_type_id?: string
  date_created?: string
  date_approved?: string | null
  transaction_amount?: number
  transaction_amount_refunded?: number
  charges_details?: Charge[]
}

const localDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Mexico_City',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

export function toMexicoDate(date: Date) {
  const parts = Object.fromEntries(localDate.formatToParts(date).map(p => [p.type, p.value]))
  return { day: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` }
}

const round = (amount: number) => Math.round(amount * 100) / 100

/** Devuelve null si el pago no es un donativo del sitio. */
export function toAdminDonation(payment: RawPayment): AdminDonation | null {
  if (payment.description !== DONATION_TITLE || payment.currency_id !== 'MXN') return null
  const date = payment.date_approved ?? payment.date_created
  if (!payment.id || !date) return null

  const status = payment.status ?? 'unknown'
  const amount = payment.transaction_amount ?? 0
  const collected = ['approved', 'refunded', 'charged_back'].includes(status)
  const refunded = !collected ? 0 : status === 'approved' ? payment.transaction_amount_refunded ?? 0 : amount
  // Comisiones e impuestos que Mercado Pago descuenta a la fundación, menos lo que haya reintegrado
  const fee = !collected
    ? 0
    : (payment.charges_details ?? [])
        .filter(c => (c.type === 'fee' || c.type === 'tax') && c.accounts?.from === 'collector')
        .reduce((total, c) => total + (c.amounts?.original ?? 0) - (c.amounts?.refunded ?? 0), 0)

  return {
    id: String(payment.id),
    ...toMexicoDate(new Date(date)),
    status,
    method: payment.payment_type_id ?? '',
    amount,
    refunded: round(refunded),
    fee: round(fee),
    net: collected ? round(amount - refunded - fee) : 0,
  }
}
