import { z } from 'zod'

const bodySchema = z.object({ password: z.string().max(200) })

const MAX_FAILURES = 10
const WINDOW_MS = 15 * 60 * 1000
// En memoria: se reinicia con el servidor y no se comparte si hay varias instancias.
// Cuenta para todos a la vez, porque detrás de un túnel o proxy las IP no son confiables.
let failures: number[] = []

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const now = Date.now()
  failures = failures.filter(time => now - time < WINDOW_MS)
  if (failures.length >= MAX_FAILURES) {
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts' })
  }

  const body = bodySchema.safeParse(await readBody(event))
  if (!body.success) throw createError({ statusCode: 400, statusMessage: 'Invalid request' })

  if (!await loginAdmin(event, body.data.password)) {
    failures.push(now)
    throw createError({ statusCode: 401, statusMessage: 'Wrong password' })
  }
  failures = []
  return { ok: true }
})
