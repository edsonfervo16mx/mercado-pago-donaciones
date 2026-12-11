<script setup lang="ts">
defineProps<{ pending: boolean }>()
const emit = defineEmits<{ success: [] }>()
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  if (loading.value) return
  error.value = ''
  if (!password.value) {
    error.value = 'Escribe la contraseña.'
    return
  }
  loading.value = true
  try {
    await $fetch('/api/admin/login', { method: 'POST', body: { password: password.value } })
    emit('success')
  }
  catch (e) {
    const status = (e as { statusCode?: number }).statusCode
    error.value = status === 401
      ? 'La contraseña no es correcta.'
      : status === 429
        ? 'Demasiados intentos. Espera 15 minutos.'
        : 'No pudimos iniciar sesión. Inténtalo de nuevo.'
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <form novalidate class="mx-auto max-w-sm pt-8" @submit.prevent="submit">
    <h1 class="text-4xl font-extrabold tracking-tight">Panel de donaciones</h1>
    <label for="admin-password" class="mt-8 block font-semibold">Contraseña</label>
    <input
      id="admin-password"
      v-model="password"
      type="password"
      autocomplete="current-password"
      class="mt-2 min-h-12 w-full rounded-lg border-2 border-ink bg-white px-4 text-lg"
      :aria-invalid="!!error"
      :aria-describedby="error ? 'login-error' : undefined"
    >
    <p v-if="error" id="login-error" role="alert" class="mt-2 font-semibold text-brand">{{ error }}</p>
    <button type="submit" class="btn-donate mt-6 w-full disabled:opacity-70" :disabled="loading || pending">
      {{ loading || pending ? 'Un momento…' : 'Entrar' }}
    </button>
  </form>
</template>
