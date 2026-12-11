<script setup lang="ts">
import { formatMXN } from '#shared/donation'

useSeoMeta({ title: 'Resultado de tu donativo | Fundación VENTURA', robots: 'noindex' })

const route = useRoute()
const query = {
  payment_id: String(route.query.payment_id ?? ''),
  external_reference: String(route.query.external_reference ?? ''),
}
const { data, error } = await useAsyncData('donation-status', () =>
  $fetch<{ status: string, amount: number }>('/api/donations/status', { query }),
)

const result = computed(() => {
  switch (error.value ? undefined : data.value?.status) {
    case 'approved':
      return {
        title: '¡Gracias por tu donativo!',
        text: `Recibimos ${formatMXN(data.value!.amount)} MXN. Con tu apoyo, más niñas y niños aprenderán ajedrez.`,
        link: { to: '/', label: 'Volver al inicio' },
      }
    case 'pending':
    case 'in_process':
      return {
        title: 'Tu donativo está en proceso',
        text: 'Mercado Pago aún no confirma el pago. No necesitas volver a donar.',
        link: { to: '/', label: 'Volver al inicio' },
      }
    case 'rejected':
    case 'cancelled':
      return {
        title: 'No se pudo completar tu donativo',
        text: 'Mercado Pago no aprobó el pago. Puedes intentarlo de nuevo o usar otro medio de pago.',
        link: { to: '/donar', label: 'Intentar de nuevo' },
      }
    default:
      return {
        title: 'No pudimos confirmar un pago',
        text: 'Si ya pagaste, revisa tu cuenta de Mercado Pago antes de volver a donar.',
        link: { to: '/donar', label: 'Ir a donar' },
      }
  }
})
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <AppHeader />
    <main class="wrap grow pt-8 pb-16">
      <div class="mx-auto max-w-lg">
        <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">{{ result.title }}</h1>
        <p class="mt-4 text-lg">{{ result.text }}</p>
        <NuxtLink :to="result.link.to" class="btn-donate mt-8 min-h-14 px-8 text-lg">{{ result.link.label }}</NuxtLink>
      </div>
    </main>
    <AppFooter />
  </div>
</template>
