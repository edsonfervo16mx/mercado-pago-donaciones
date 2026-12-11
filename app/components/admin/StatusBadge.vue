<script setup lang="ts">
import { statusLabel } from '#shared/admin'

const props = defineProps<{ status: string }>()
const icon = computed(() => {
  switch (props.status) {
    case 'approved': return { text: '✓', class: 'bg-[#1b6e3c] text-white' }
    case 'rejected':
    case 'cancelled': return { text: '✕', class: 'bg-[#a3261b] text-white' }
    case 'refunded':
    case 'charged_back': return { text: '↩', class: 'bg-ink text-white' }
    default: return { text: '…', class: 'bg-gold text-ink' }
  }
})
</script>

<template>
  <span class="inline-flex items-center gap-2 whitespace-nowrap">
    <span aria-hidden="true" class="grid size-5 place-items-center rounded-full text-xs font-bold" :class="icon.class">{{ icon.text }}</span>
    {{ statusLabel(status) }}
  </span>
</template>
