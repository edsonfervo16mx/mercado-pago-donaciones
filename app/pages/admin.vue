<script setup lang="ts">
import type { AdminReport } from '#shared/admin'

useSeoMeta({ title: 'Panel de donaciones | Fundación VENTURA', robots: 'noindex, nofollow' })

const { data, error, status, refresh, clear } = await useFetch<AdminReport>('/api/admin/donations', { key: 'admin-donations' })
const code = computed(() => error.value?.statusCode)

// Mantiene el formulario en pantalla mientras cargan los datos
const signingIn = ref(false)
async function onLogin() {
  signingIn.value = true
  await refresh()
  signingIn.value = false
}

async function logout() {
  await $fetch('/api/admin/logout', { method: 'POST' })
  clear()
  await refresh()
}
// Que los datos no queden en memoria al salir del panel
onBeforeRouteLeave(() => clear())
</script>

<template>
  <div class="min-h-dvh">
    <header class="wrap flex items-center justify-between gap-4 py-4">
      <NuxtLink to="/" class="font-display text-lg font-bold">Fundación VENTURA</NuxtLink>
      <button v-if="data || (error && code !== 401 && code !== 503)" type="button" class="btn-quiet" @click="logout">Salir</button>
    </header>
    <main class="wrap pt-4 pb-16">
      <AdminLoginForm v-if="code === 401 || signingIn" :pending="signingIn" @success="onLogin" />
      <div v-else-if="code === 503" class="max-w-lg">
        <h1 class="text-4xl font-extrabold tracking-tight">El panel no está configurado</h1>
        <p class="mt-4 text-lg">Falta la variable NUXT_ADMIN_PASSWORD, de 12 caracteres o más, en el servidor.</p>
      </div>
      <div v-else-if="error" class="max-w-lg">
        <h1 class="text-4xl font-extrabold tracking-tight">No pudimos cargar las donaciones</h1>
        <p class="mt-4 text-lg">Mercado Pago no respondió. Inténtalo de nuevo en unos minutos.</p>
        <button type="button" class="btn-donate mt-6" @click="refresh()">Intentar de nuevo</button>
      </div>
      <AdminDashboard v-else-if="data" :report="data" :refreshing="status === 'pending'" @refresh="refresh()" />
    </main>
  </div>
</template>
