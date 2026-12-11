import { describe, expect, it } from 'vitest'
import { toAdminDonation } from '../server/utils/donations'
import {
  type AdminDonation, formatMoney, getBalance, getByAmount, getByMethod, getMonthly, getTimeline, niceTicks, periodStart, toCSV,
} from '../shared/admin'

const payment = {
  id: 1,
  description: 'Donativo a Fundación VENTURA',
  currency_id: 'MXN',
  status: 'approved',
  payment_type_id: 'credit_card',
  date_created: '2026-12-10T23:15:08.000-04:00',
  date_approved: '2026-12-10T23:15:08.000-04:00',
  transaction_amount: 75,
  transaction_amount_refunded: 0,
  charges_details: [{ type: 'fee', amounts: { original: 7.68, refunded: 0 }, accounts: { from: 'collector' } }],
}
const donation = (data: Partial<AdminDonation>): AdminDonation => ({
  id: '1', day: '2026-12-10', time: '21:00', status: 'approved', method: 'credit_card',
  amount: 100, refunded: 0, fee: 8.69, net: 91.31, ...data,
})

describe('toAdminDonation', () => {
  it('convierte un pago real y usa la hora de México', () => {
    expect(toAdminDonation(payment)).toEqual({
      id: '1', day: '2026-12-10', time: '21:15', status: 'approved', method: 'credit_card',
      amount: 75, refunded: 0, fee: 7.68, net: 67.32,
    })
  })

  it('cambia de día según la hora de México, no la de Mercado Pago', () => {
    expect(toAdminDonation({ ...payment, date_approved: '2026-12-11T01:30:00.000-04:00' })?.day).toBe('2026-12-10')
  })

  it('ignora pagos que no son donativos del sitio', () => {
    expect(toAdminDonation({ ...payment, description: 'Otra venta' })).toBeNull()
    expect(toAdminDonation({ ...payment, currency_id: 'USD' })).toBeNull()
  })

  it('un rechazo no genera comisión ni ingreso, aunque la API traiga el cargo', () => {
    expect(toAdminDonation({ ...payment, status: 'rejected', date_approved: null })).toMatchObject({ fee: 0, net: 0 })
  })

  it('resta devoluciones parciales y totales', () => {
    expect(toAdminDonation({ ...payment, transaction_amount_refunded: 25 })).toMatchObject({ refunded: 25, net: 42.32 })
    const full = { ...payment, status: 'refunded', charges_details: [{ type: 'fee', amounts: { original: 7.68, refunded: 7.68 }, accounts: { from: 'collector' } }] }
    expect(toAdminDonation(full)).toMatchObject({ refunded: 75, fee: 0, net: 0 })
    expect(toAdminDonation({ ...payment, status: 'charged_back' })).toMatchObject({ refunded: 75, net: -7.68 })
  })

  it('no resta cargos que paga el donante', () => {
    const charges_details = [{ type: 'fee', amounts: { original: 5 }, accounts: { from: 'payer' } }]
    expect(toAdminDonation({ ...payment, charges_details })).toMatchObject({ fee: 0, net: 75 })
  })
})

describe('balance', () => {
  const list = [
    donation({ id: '1' }),
    donation({ id: '2', amount: 50, fee: 6.67, net: 43.33, day: '2026-11-30', method: 'account_money' }),
    donation({ id: '3', status: 'rejected', fee: 0, net: 0 }),
    donation({ id: '4', status: 'pending', fee: 0, net: 0 }),
    donation({ id: '5', status: 'refunded', amount: 80, refunded: 80, fee: 0, net: 0 }),
  ]

  it('cuenta solo lo cobrado y cuadra', () => {
    const b = getBalance(list)
    expect(b).toMatchObject({ count: 3, gross: 230, refunded: 80, fee: 15.36, net: 134.64 })
    expect(b.gross - b.refunded - b.fee).toBeCloseTo(b.net, 2)
  })

  it('no acumula errores de centavos', () => {
    expect(getBalance(Array.from({ length: 10 }, () => donation({ amount: 0.1 }))).gross).toBe(1)
  })

  it('sin donativos da cero', () => {
    expect(getBalance([])).toEqual({ count: 0, gross: 0, refunded: 0, fee: 0, net: 0, average: 0 })
  })

  it('agrupa por mes, medio y monto sin perder dinero', () => {
    const total = (groups: { gross: number }[]) => groups.reduce((sum, g) => sum + g.gross, 0)
    expect(getMonthly(list).map(m => m.key)).toEqual(['2026-12', '2026-11'])
    expect(total(getMonthly(list))).toBe(230)
    expect(total(getByMethod(list))).toBe(230)
    expect(total(getByAmount(list, [50, 100, 200]))).toBe(230)
    expect(getByAmount(list, [50, 100, 200]).map(g => g.count)).toEqual([1, 1, 0, 1])
  })

  it('arma la línea de tiempo por día o por mes, con huecos', () => {
    const days = getTimeline(list, '2026-11-11', '2026-12-10')
    expect(days.unit).toBe('día')
    expect(days.buckets).toHaveLength(30)
    expect(days.buckets.at(-1)).toMatchObject({ key: '2026-12-10', gross: 180 })
    const months = getTimeline(list, '2026-01-01', '2026-12-10')
    expect(months.unit).toBe('mes')
    expect(months.buckets).toHaveLength(12)
    expect(getTimeline(list, '2026-12-01', '2026-12-31')).toMatchObject({ unit: 'día' })
  })

  it('calcula el inicio de cada periodo', () => {
    expect(periodStart('30d', '2026-12-10', list)).toBe('2026-11-11')
    expect(periodStart('month', '2026-12-10', list)).toBe('2026-12-01')
    expect(periodStart('year', '2026-12-10', list)).toBe('2026-01-01')
    expect(periodStart('all', '2026-12-10', list)).toBe('2026-11-11')
    expect(periodStart('all', '2026-12-10', [donation({ day: '2025-03-01' })])).toBe('2025-03-01')
  })
})

it('formatea dinero, ejes y CSV', () => {
  expect(formatMoney(1234.5)).toBe('$1,234.50')
  expect(formatMoney(-7.68)).toBe('−$7.68')
  expect(formatMoney(-0)).toBe('$0.00')
  expect(niceTicks(595)).toEqual([0, 200, 400, 600])
  expect(niceTicks(0)).toEqual([0, 50, 100])
  expect(toCSV([donation({})]).split('\r\n')[1]).toBe('"1","2026-12-10","21:00","Aprobado","Tarjeta de crédito","100.00","0.00","8.69","91.31"')
})
