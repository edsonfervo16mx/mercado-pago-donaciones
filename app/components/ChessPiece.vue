<script setup lang="ts">
defineProps<{ type: 'pawn' | 'knight' | 'rook' }>()
</script>

<!-- Pieza dibujada en un cuadro de 100 × 100; usa los colores de relleno y trazo del padre. -->
<template>
  <g stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
    <template v-if="type === 'pawn'">
      <path d="M38 48h24l8 30H30z" />
      <circle cx="50" cy="33" r="16" />
      <rect x="32" y="45" width="36" height="8" rx="4" />
    </template>
    <template v-else-if="type === 'rook'">
      <path d="M36 42h28l5 36H31z" />
      <path d="M28 18h11v8h6v-8h10v8h6v-8h11v20l-8 6H36l-8-6z" />
    </template>
    <template v-else>
      <path d="M33 78c0-16 17-21 17-34-5 6-12 6-17 9-4 4-8 7-13 3-3-3-2-7 1-11 4-7 5-14 10-20 3-4 6-6 10-7l2-9 9 8c19 2 27 18 27 35 0 10-5 17-4 26z" />
      <path d="M57 24c9 5 13 14 12 25" fill="none" />
      <circle cx="40" cy="31" r="1.6" fill="#1F2A44" />
    </template>
    <rect x="24" y="78" width="52" height="11" rx="4" />
  </g>
</template>
