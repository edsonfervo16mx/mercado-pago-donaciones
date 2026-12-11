<script setup lang="ts">
const props = defineProps<{ items: { key: string, label: string, value: number, text: string, detail: string }[] }>()
const max = computed(() => Math.max(1, ...props.items.map(i => i.value)))
</script>

<template>
  <ul class="grid gap-4">
    <li v-for="item in items" :key="item.key" :title="item.detail">
      <div class="flex items-baseline justify-between gap-4">
        <span>{{ item.label }}</span>
        <span class="font-semibold tabular-nums">{{ item.text }}<span class="sr-only">, {{ item.detail }}</span></span>
      </div>
      <div class="mt-1 h-3">
        <div v-if="item.value" class="h-full rounded-r-sm bg-data" :style="{ width: `${(item.value / max) * 100}%` }" />
      </div>
    </li>
  </ul>
</template>
