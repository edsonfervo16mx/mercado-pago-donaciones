<script setup lang="ts">
import { type Bucket, formatMoney, niceTicks } from '#shared/admin'

const props = defineProps<{ buckets: Bucket[], label: string }>()

const active = ref<number | null>(null)
const ticks = computed(() => niceTicks(Math.max(0, ...props.buckets.map(b => b.gross))))
const top = computed(() => ticks.value.at(-1)!)
const percent = (value: number) => (value / top.value) * 100
const axisLabel = (value: number) => top.value >= 10_000 && value ? `$${value / 1000}K` : `$${value.toLocaleString('en-US')}`

// Unas cinco fechas en el eje, repartidas; en celular, la mitad
const labelEvery = computed(() => Math.ceil(props.buckets.length / 5))
const shortLabel = (bucket: Bucket) => bucket.key.length === 10 ? bucket.label.split(' ').slice(0, 2).join(' ') : bucket.label
const activeBucket = computed(() => active.value === null ? null : props.buckets[active.value] ?? null)
// El recuadro se queda dentro de la gráfica en los extremos
const tooltipLeft = computed(() => (((active.value ?? 0) + 0.5) / props.buckets.length) * 100)
const tooltipShift = computed(() => tooltipLeft.value < 25 ? '0%' : tooltipLeft.value > 75 ? '-100%' : '-50%')

function move(event: KeyboardEvent) {
  const last = props.buckets.length - 1
  const current = active.value ?? last
  const next = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }[event.key]
  if (next === undefined) return
  event.preventDefault()
  active.value = Math.min(last, Math.max(0, next))
}

watch(() => props.buckets, () => { active.value = null })
</script>

<template>
  <div
    class="relative rounded-sm"
    role="group"
    tabindex="0"
    :aria-label="`${label}. Usa las flechas para recorrer los valores.`"
    @keydown="move"
    @focus="active ??= buckets.length - 1"
    @blur="active = null"
    @pointerleave="active = null"
  >
    <div class="relative ml-14 h-56">
      <div v-for="tick in ticks" :key="tick" class="absolute inset-x-0 border-t border-ink/10" :style="{ bottom: `${percent(tick)}%` }">
        <span class="absolute right-full -translate-y-1/2 pr-2 text-sm tabular-nums text-ink/75">{{ axisLabel(tick) }}</span>
      </div>
      <div class="absolute inset-0 flex items-stretch">
        <div
          v-for="(bucket, i) in buckets"
          :key="bucket.key"
          class="flex min-w-0 flex-1 items-end justify-center px-px"
          @pointerenter="active = i"
          @pointerdown="active = i"
        >
          <div
            v-if="bucket.gross"
            class="w-full max-w-6 rounded-t-sm bg-data transition-opacity"
            :class="{ 'opacity-40': active !== null && active !== i }"
            :style="{ height: `${percent(bucket.gross)}%` }"
          />
        </div>
      </div>
      <div
        v-if="activeBucket"
        class="pointer-events-none absolute top-0 z-10 rounded-lg bg-ink px-3 py-2 text-sm whitespace-nowrap text-cream"
        :style="{ left: `${tooltipLeft}%`, transform: `translateX(${tooltipShift})` }"
      >
        <p class="text-base font-bold tabular-nums">{{ formatMoney(activeBucket.gross) }}</p>
        <p>{{ activeBucket.label }}</p>
        <p>{{ activeBucket.count }} {{ activeBucket.count === 1 ? 'donativo' : 'donativos' }}</p>
      </div>
    </div>
    <div class="ml-14 flex pt-2" aria-hidden="true">
      <div v-for="(bucket, i) in buckets" :key="bucket.key" class="relative h-5 flex-1">
        <span v-if="(buckets.length - 1 - i) % labelEvery === 0" class="absolute left-1/2 -translate-x-1/2 text-sm whitespace-nowrap text-ink/75"
          :class="{ 'max-sm:hidden': (buckets.length - 1 - i) % (labelEvery * 2) !== 0 }"
        >
          {{ shortLabel(bucket) }}
        </span>
      </div>
    </div>
    <p class="sr-only" aria-live="polite">
      <template v-if="activeBucket">{{ activeBucket.label }}: {{ formatMoney(activeBucket.gross) }}, {{ activeBucket.count }} donativos</template>
    </p>
  </div>
</template>
