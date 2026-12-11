<script setup lang="ts">
import { DEFAULT_AMOUNT, MAX_AMOUNT, MIN_AMOUNT, PRESET_AMOUNTS, formatMXN, parseAmount } from '#shared/donation'

const choice = ref<number | 'custom'>(DEFAULT_AMOUNT)
const customAmount = ref('')
const amountError = ref('')
const serverError = ref('')
const loading = ref(false)
const customInput = useTemplateRef<HTMLInputElement>('customInput')

const selection = computed(() =>
  choice.value === 'custom' ? parseAmount(customAmount.value) : { amount: choice.value },
)
const buttonLabel = computed(() => {
  if (loading.value) return 'Un momento…'
  const { amount } = selection.value
  return amount ? `Donar ${formatMXN(amount)} MXN` : 'Donar'
})

watch([choice, customAmount], () => {
  amountError.value = ''
  serverError.value = ''
})

async function submit() {
  if (loading.value) return
  serverError.value = ''

  const { amount, error } = { error: '', ...selection.value }
  if (!amount) {
    amountError.value = error
    customInput.value?.focus()
    return
  }

  loading.value = true
  try {
    const { checkoutUrl } = await $fetch<{ checkoutUrl: string }>('/api/donations', {
      method: 'POST',
      body: { amount },
    })
    // Sigue en "cargando" hasta que el navegador sale hacia Mercado Pago
    await navigateTo(checkoutUrl, { external: true })
  }
  catch {
    serverError.value = 'No pudimos iniciar el pago. Inténtalo de nuevo en unos minutos.'
    loading.value = false
  }
}

// Al volver con el botón "atrás", el navegador puede restaurar la página aún cargando
function onPageShow(event: PageTransitionEvent) {
  if (event.persisted) loading.value = false
}
onMounted(() => window.addEventListener('pageshow', onPageShow))
onBeforeUnmount(() => window.removeEventListener('pageshow', onPageShow))
</script>

<template>
  <form novalidate :aria-busy="loading" @submit.prevent="submit">
    <fieldset :disabled="loading">
      <legend class="text-lg font-semibold">¿Cuánto quieres donar?</legend>
      <div class="mt-4 grid grid-cols-2 gap-3">
        <label v-for="amount in PRESET_AMOUNTS" :key="amount" class="option">
          <input v-model="choice" type="radio" name="amount" :value="amount">
          <span><span class="font-display text-2xl font-bold">{{ formatMXN(amount) }}</span> MXN</span>
        </label>
        <label class="option">
          <input v-model="choice" type="radio" name="amount" value="custom">
          <span class="font-semibold">Otra cantidad</span>
        </label>
      </div>

      <div v-if="choice === 'custom'" class="mt-6">
        <label for="custom-amount" class="font-semibold">Cantidad en pesos</label>
        <div class="relative mt-2">
          <span aria-hidden="true" class="absolute inset-y-0 left-4 grid place-items-center text-xl">$</span>
          <input
            id="custom-amount"
            ref="customInput"
            v-model="customAmount"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            maxlength="10"
            class="min-h-14 w-full rounded-lg border-2 bg-white pr-16 pl-9 text-xl"
            :class="amountError ? 'border-brand' : 'border-ink'"
            :aria-invalid="!!amountError"
            :aria-describedby="amountError ? 'amount-error amount-hint' : 'amount-hint'"
          >
          <span aria-hidden="true" class="absolute inset-y-0 right-4 grid place-items-center">MXN</span>
        </div>
        <p v-if="amountError" id="amount-error" role="alert" class="mt-2 font-semibold text-brand">
          {{ amountError }}
        </p>
        <p id="amount-hint" class="mt-2">
          De {{ formatMXN(MIN_AMOUNT) }} a {{ formatMXN(MAX_AMOUNT) }}, sin centavos.
        </p>
      </div>
    </fieldset>

    <button type="submit" class="btn-donate mt-8 min-h-14 w-full text-lg disabled:cursor-wait disabled:opacity-70" :disabled="loading">
      {{ buttonLabel }}
    </button>
    <p v-if="serverError" role="alert" class="mt-4 font-semibold text-brand">{{ serverError }}</p>
    <p class="mt-4">Pagarás en el sitio de Mercado Pago. Nosotros no vemos los datos de tu tarjeta.</p>
  </form>
</template>

<style scoped>
@reference "~/assets/css/main.css";

.option {
  @apply flex min-h-20 cursor-pointer items-center gap-3 rounded-lg border-2 border-sand bg-sand px-4 transition-colors hover:border-ink;
}

.option:has(:checked) {
  @apply border-ink bg-ink text-cream;
}

.option:has(:focus-visible) {
  @apply outline-3 outline-offset-3 outline-ink;
}

.option input {
  @apply size-5 shrink-0 accent-brand outline-none;
}

.option:has(:checked) input {
  @apply accent-gold;
}
</style>
