<script setup lang="ts">
import {
  type AdminReport, type Period, PERIODS, formatMoney, getBalance, getByAmount, getByMethod, getMonthly, getTimeline, periodStart,
} from '#shared/admin'
import { PRESET_AMOUNTS } from '#shared/donation'

const props = defineProps<{ report: AdminReport, refreshing: boolean }>()
defineEmits<{ refresh: [] }>()

const period = ref<Period>('all')
const start = computed(() => periodStart(period.value, props.report.today, props.report.donations))
const donations = computed(() => props.report.donations.filter(d => d.day >= start.value))

const balance = computed(() => getBalance(donations.value))
const timeline = computed(() => getTimeline(donations.value, start.value, props.report.today))
const monthly = computed(() => getMonthly(donations.value))
const count = (n: number) => `${n} ${n === 1 ? 'donativo' : 'donativos'}`
const byMethod = computed(() => getByMethod(donations.value).map(b => ({
  key: b.key, label: b.label, value: b.gross, text: formatMoney(b.gross), detail: count(b.count),
})))
const byAmount = computed(() => getByAmount(donations.value, PRESET_AMOUNTS).map(b => ({
  key: b.key, label: b.label, value: b.count, text: String(b.count), detail: `${formatMoney(b.gross)} en total`,
})))
</script>

<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-4">
      <h1 class="text-4xl font-extrabold tracking-tight">Donaciones</h1>
      <div class="flex flex-wrap items-end gap-4">
        <label class="grid gap-1 font-semibold">
          Periodo
          <select v-model="period" class="field">
            <option v-for="p in PERIODS" :key="p.value" :value="p.value">{{ p.label }}</option>
          </select>
        </label>
        <button type="button" class="btn-quiet" :disabled="refreshing" @click="$emit('refresh')">
          {{ refreshing ? 'Actualizando…' : 'Actualizar' }}
        </button>
      </div>
    </div>
    <p class="mt-2">Datos de Mercado Pago a las {{ report.updatedAt }}, hora del centro de México.</p>
    <p v-if="report.truncated" role="alert" class="mt-2 font-semibold text-brand">
      Hay más pagos de los que el panel puede consultar. Estos totales están incompletos.
    </p>

    <dl class="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <div class="panel col-span-2 lg:col-span-1">
        <dt>Ingreso neto</dt>
        <dd class="font-display text-4xl font-bold">{{ formatMoney(balance.net) }}</dd>
      </div>
      <div class="panel max-sm:px-4">
        <dt>Donado</dt>
        <dd class="text-xl font-semibold sm:text-2xl">{{ formatMoney(balance.gross) }}</dd>
      </div>
      <div class="panel max-sm:px-4">
        <dt>Donativos</dt>
        <dd class="text-xl font-semibold sm:text-2xl">{{ balance.count }}</dd>
      </div>
      <div class="panel col-span-2 lg:col-span-1">
        <dt>Donativo promedio</dt>
        <dd class="text-xl font-semibold sm:text-2xl">{{ formatMoney(balance.average) }}</dd>
      </div>
    </dl>

    <div class="mt-4 grid gap-4 lg:grid-cols-3">
      <section class="panel min-w-0 lg:col-span-2" aria-labelledby="timeline-title">
        <h2 id="timeline-title" class="mb-6 text-xl font-bold">Donado por {{ timeline.unit }}</h2>
        <AdminColumnChart :buckets="timeline.buckets" :label="`Donado por ${timeline.unit}`" />
      </section>

      <section class="panel" aria-labelledby="balance-title">
        <h2 id="balance-title" class="mb-4 text-xl font-bold">Balance de ingresos</h2>
        <dl class="balance">
          <div><dt>Donado</dt><dd>{{ formatMoney(balance.gross) }}</dd></div>
          <div><dt>Devoluciones y contracargos</dt><dd>{{ formatMoney(-balance.refunded) }}</dd></div>
          <div><dt>Comisiones de Mercado Pago</dt><dd>{{ formatMoney(-balance.fee) }}</dd></div>
          <div class="total"><dt>Ingreso neto</dt><dd>{{ formatMoney(balance.net) }}</dd></div>
        </dl>
      </section>
    </div>

    <div class="mt-4 grid gap-4 md:grid-cols-2">
      <section class="panel" aria-labelledby="method-title">
        <h2 id="method-title" class="mb-4 text-xl font-bold">Donado por medio de pago</h2>
        <AdminBarList v-if="byMethod.length" :items="byMethod" />
        <p v-else>Aún no hay donativos en este periodo.</p>
      </section>
      <section class="panel" aria-labelledby="amount-title">
        <h2 id="amount-title" class="mb-4 text-xl font-bold">Donativos por monto elegido</h2>
        <AdminBarList :items="byAmount" />
      </section>
    </div>

    <section class="panel mt-4" aria-labelledby="monthly-title">
      <h2 id="monthly-title" class="mb-4 text-xl font-bold">Balance por mes</h2>
      <div v-if="monthly.length" class="overflow-x-auto" tabindex="0" role="region" aria-labelledby="monthly-title">
        <table class="data-table">
          <thead>
            <tr>
              <th scope="col">Mes</th>
              <th scope="col" class="num">Donativos</th>
              <th scope="col" class="num">Donado</th>
              <th scope="col" class="num">Devoluciones</th>
              <th scope="col" class="num">Comisiones</th>
              <th scope="col" class="num">Neto</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in monthly" :key="m.key">
              <td>{{ m.label }}</td>
              <td class="num">{{ m.count }}</td>
              <td class="num">{{ formatMoney(m.gross) }}</td>
              <td class="num">{{ formatMoney(-m.refunded) }}</td>
              <td class="num">{{ formatMoney(-m.fee) }}</td>
              <td class="num font-semibold">{{ formatMoney(m.net) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else>Aún no hay donativos en este periodo.</p>
    </section>

    <section class="panel mt-4" aria-labelledby="list-title">
      <h2 id="list-title" class="mb-4 text-xl font-bold">Todas las operaciones</h2>
      <AdminDonationsTable :donations="donations" :today="report.today" />
    </section>
  </div>
</template>

<style scoped>
@reference "~/assets/css/main.css";

.balance > div {
  @apply flex items-baseline justify-between gap-4 border-b border-ink/10 py-3;
}

.balance dd {
  @apply shrink-0 tabular-nums;
}

.balance .total {
  @apply border-b-0 border-t-2 border-ink text-lg font-bold;
}
</style>
