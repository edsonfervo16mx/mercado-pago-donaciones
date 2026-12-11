import { describe, expect, it } from 'vitest'
import { DEFAULT_AMOUNT, PRESET_AMOUNTS, donationSchema, formatMXN, parseAmount } from '../shared/donation'

describe('parseAmount', () => {
  it.each([
    ['10', 10],
    ['50', 50],
    ['50000', 50_000],
    ['1,500', 1500],
    [' 75 ', 75],
  ])('acepta %j', (input, amount) => {
    expect(parseAmount(input)).toEqual({ amount })
  })

  it.each(['', '   ', '9', '0', '50001', '-50', '10.5', '1,50', '1e3', 'abc', '50 pesos', '9'.repeat(400)])(
    'rechaza %j',
    (input) => {
      const result = parseAmount(input)
      expect(result.amount).toBeUndefined()
      expect(result.error).toBeTruthy()
    },
  )
})

describe('donationSchema', () => {
  it.each([10, 50, 50_000, ...PRESET_AMOUNTS])('acepta %j', (amount) => {
    expect(donationSchema.safeParse({ amount }).success).toBe(true)
  })

  it.each([9, 50_001, -50, 10.5, '100', '', null, undefined, NaN, Infinity])('rechaza %j', (amount) => {
    expect(donationSchema.safeParse({ amount }).success).toBe(false)
  })
})

it('el monto inicial es una de las opciones', () => {
  expect(PRESET_AMOUNTS).toContain(DEFAULT_AMOUNT)
})

it('formatea pesos', () => {
  expect(formatMXN(50_000)).toBe('$50,000')
})
