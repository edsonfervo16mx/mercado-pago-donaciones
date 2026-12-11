import { formatMXN } from './donation'

/** Un donativo tal como lo ve el panel. Montos en pesos; día y hora, del centro de México. */
export interface AdminDonation {
  id: string
  day: string // AAAA-MM-DD
  time: string // HH:MM
  status: string
  method: string
  amount: number
  refunded: number
  fee: number
  net: number
}

export interface AdminReport {
  today: string
  updatedAt: string
  truncated: boolean
  donations: AdminDonation[]
}

export const STATUS_LABELS: Record<string, string> = {
  approved: 'Aprobado',
  pending: 'Pendiente',
  in_process: 'En proceso',
  authorized: 'Autorizado',
  in_mediation: 'En disputa',
  rejected: 'Rechazado',
  cancelled: 'Cancelado',
  refunded: 'Devuelto',
  charged_back: 'Contracargo',
}

export const METHOD_LABELS: Record<string, string> = {
  credit_card: 'Tarjeta de crédito',
  debit_card: 'Tarjeta de débito',
  prepaid_card: 'Tarjeta prepagada',
  account_money: 'Saldo de Mercado Pago',
  ticket: 'Efectivo',
  atm: 'Cajero automático',
  bank_transfer: 'Transferencia',
}

export const statusLabel = (status: string) => STATUS_LABELS[status] ?? status
export const methodLabel = (method: string) => METHOD_LABELS[method] ?? 'Otro medio'

const money = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
/** Pesos con centavos: $1,234.50. Usa en-US porque México escribe los montos igual. */
export function formatMoney(amount: number): string {
  return `${amount < 0 ? '−' : ''}$${money.format(Math.abs(amount))}`
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
export function formatDay(day: string): string {
  const [year, month, date] = day.split('-')
  return `${Number(date)} ${MONTHS[Number(month) - 1]} ${year}`
}
export function formatMonth(month: string): string {
  const [year, number] = month.split('-')
  return `${MONTHS[Number(number) - 1]} ${year}`
}

// --- Periodos ---

export const PERIODS = [
  { value: 'all', label: 'Todo el tiempo' },
  { value: '30d', label: 'Últimos 30 días' },
  { value: 'month', label: 'Este mes' },
  { value: 'year', label: 'Este año' },
] as const
export type Period = typeof PERIODS[number]['value']

export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** Primer día del periodo. Con "todo", el del donativo más antiguo, y al menos 30 días. */
export function periodStart(period: Period, today: string, donations: AdminDonation[]): string {
  const last30 = addDays(today, -29)
  switch (period) {
    case '30d': return last30
    case 'month': return `${today.slice(0, 7)}-01`
    case 'year': return `${today.slice(0, 4)}-01-01`
    default: return donations.reduce((first, d) => (d.day < first ? d.day : first), last30)
  }
}

// --- Balance ---

export interface Balance {
  count: number
  gross: number
  refunded: number
  fee: number
  net: number
  average: number
}

/** Solo lo que llegó a cobrarse cuenta como ingreso; lo devuelto se resta después. */
const INCOME_STATUSES = ['approved', 'refunded', 'charged_back']
export const isIncome = (d: AdminDonation) => INCOME_STATUSES.includes(d.status)

const cents = (amount: number) => Math.round(amount * 100)

export function getBalance(donations: AdminDonation[]): Balance {
  const income = donations.filter(isIncome)
  const sum = (key: 'amount' | 'refunded' | 'fee' | 'net') =>
    income.reduce((total, d) => total + cents(d[key]), 0) / 100
  const gross = sum('amount')
  return {
    count: income.length,
    gross,
    refunded: sum('refunded'),
    fee: sum('fee'),
    net: sum('net'),
    average: income.length ? gross / income.length : 0,
  }
}

function groupBy(donations: AdminDonation[], key: (d: AdminDonation) => string) {
  const groups = new Map<string, AdminDonation[]>()
  for (const d of donations) {
    const name = key(d)
    groups.set(name, [...(groups.get(name) ?? []), d])
  }
  return groups
}

export interface Bucket extends Balance {
  key: string
  label: string
}

/** Ingresos por día si el periodo es de hasta 31 días; si no, por mes. Incluye los vacíos. */
export function getTimeline(donations: AdminDonation[], start: string, end: string) {
  const byDay = addDays(start, 31) > end
  const size = byDay ? 10 : 7
  const groups = groupBy(donations, d => d.day.slice(0, size))
  const keys = new Set<string>()
  for (let day = start; day <= end; day = addDays(day, 1)) keys.add(day.slice(0, size))

  const buckets: Bucket[] = [...keys].map(key => ({
    key,
    label: byDay ? formatDay(key) : formatMonth(key),
    ...getBalance(groups.get(key) ?? []),
  }))
  return { unit: byDay ? 'día' as const : 'mes' as const, buckets }
}

/** Balance por mes, del más reciente al más antiguo. Solo meses con ingresos. */
export function getMonthly(donations: AdminDonation[]): Bucket[] {
  return [...groupBy(donations.filter(isIncome), d => d.day.slice(0, 7))]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, group]) => ({ key, label: formatMonth(key), ...getBalance(group) }))
}

export function getByMethod(donations: AdminDonation[]): Bucket[] {
  return [...groupBy(donations.filter(isIncome), d => methodLabel(d.method))]
    .map(([label, group]) => ({ key: label, label, ...getBalance(group) }))
    .sort((a, b) => b.gross - a.gross)
}

/** Cuántos donativos hubo de cada opción del formulario. */
export function getByAmount(donations: AdminDonation[], presets: readonly number[]): Bucket[] {
  const groups = groupBy(donations.filter(isIncome), d => (presets.includes(d.amount) ? String(d.amount) : 'other'))
  return [...presets.map(String), 'other'].map(key => ({
    key,
    label: key === 'other' ? 'Otra cantidad' : formatMXN(Number(key)),
    ...getBalance(groups.get(key) ?? []),
  }))
}

/** Marcas limpias para el eje: 0, 100, 200… */
export function niceTicks(max: number): number[] {
  if (max <= 0) return [0, 50, 100]
  const rough = max / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map(n => n * power).find(n => n >= rough)!
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => Number((i * step).toFixed(2)))
}

// --- Exportar ---

export function toCSV(donations: AdminDonation[]): string {
  const rows = [
    ['Operación', 'Fecha', 'Hora', 'Estado', 'Medio de pago', 'Monto', 'Devuelto', 'Comisión', 'Neto'],
    ...donations.map(d => [
      d.id, d.day, d.time, statusLabel(d.status), methodLabel(d.method),
      d.amount.toFixed(2), d.refunded.toFixed(2), d.fee.toFixed(2), d.net.toFixed(2),
    ]),
  ]
  return rows.map(row => row.map(cell => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\r\n')
}
