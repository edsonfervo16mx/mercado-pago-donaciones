export default defineEventHandler((event) => {
  logoutAdmin(event)
  return { ok: true }
})
