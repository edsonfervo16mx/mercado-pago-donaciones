import { createHash, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'

const SESSION_NAME = 'ventura_admin'
const MIN_PASSWORD = 12

const sha256 = (text: string) => createHash('sha256').update(text).digest()

function getAdminPassword(event: H3Event): string {
  const { adminPassword } = useRuntimeConfig(event)
  // Nuxt convierte a número las contraseñas con solo dígitos; tampoco se aceptan
  if (typeof adminPassword !== 'string' || adminPassword.length < MIN_PASSWORD) {
    throw createError({ statusCode: 503, statusMessage: 'Admin not configured' })
  }
  return adminPassword
}

/** La clave de la sesión sale de ambos secretos: al cambiar la contraseña se cierran las sesiones. */
function useAdminSession(event: H3Event) {
  const { mpAccessToken } = useRuntimeConfig(event)
  return useSession<{ admin?: boolean }>(event, {
    name: SESSION_NAME,
    password: sha256(`admin-session:${mpAccessToken}:${getAdminPassword(event)}`).toString('hex'),
    maxAge: 8 * 60 * 60,
    sessionHeader: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/' },
  })
}

/** Toda ruta de /api/admin debe llamarla, salvo las de entrar y salir. */
export async function requireAdmin(event: H3Event) {
  setHeader(event, 'Cache-Control', 'no-store')
  getAdminPassword(event)
  if (getCookie(event, SESSION_NAME) && (await useAdminSession(event)).data.admin) return
  throw createError({ statusCode: 401, statusMessage: 'Login required' })
}

export async function loginAdmin(event: H3Event, password: string): Promise<boolean> {
  if (!timingSafeEqual(sha256(password), sha256(getAdminPassword(event)))) return false
  await (await useAdminSession(event)).update({ admin: true })
  return true
}

export function logoutAdmin(event: H3Event) {
  deleteCookie(event, SESSION_NAME, { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/' })
}
