import { z } from 'zod'

export const PRESET_AMOUNTS = [50, 100, 200] as const
export const DEFAULT_AMOUNT = 100
// Límites provisionales, en pesos mexicanos
export const MIN_AMOUNT = 10
export const MAX_AMOUNT = 50_000

/** Nombre del cobro en Mercado Pago. El panel lo usa para reconocer los donativos: si cambia, dejará de ver los anteriores. */
export const DONATION_TITLE = 'Donativo a Fundación VENTURA'

/** Cuerpo de POST /api/donations. El servidor debe validarlo siempre. */
export const donationSchema = z.object({
  amount: z.number().int().min(MIN_AMOUNT).max(MAX_AMOUNT),
})

export function formatMXN(amount: number): string {
  return `$${amount.toLocaleString('es-MX')}`
}

export type AmountResult =
  | { amount: number, error?: undefined }
  | { amount?: undefined, error: string }

/** Interpreta lo que la persona escribió en "Otra cantidad". Acepta "1500" y "1,500". */
export function parseAmount(input: string): AmountResult {
  const text = input.trim()
  if (!text) return { error: 'Escribe la cantidad que quieres donar.' }
  if (!/^(\d+|\d{1,3}(,\d{3})+)$/.test(text)) {
    return { error: 'Usa solo números enteros, sin centavos.' }
  }

  const result = donationSchema.safeParse({ amount: Number(text.replaceAll(',', '')) })
  if (!result.success) {
    return { error: `La cantidad debe ser de ${formatMXN(MIN_AMOUNT)} a ${formatMXN(MAX_AMOUNT)} MXN.` }
  }
  return { amount: result.data.amount }
}
