<script setup lang="ts">
const SIZE = 5
const squares = Array.from({ length: SIZE * SIZE }, (_, i) => {
  const col = i % SIZE
  const row = Math.floor(i / SIZE)
  return { col, row, dark: (col + row) % 2 === 1 }
})
</script>

<!-- Tablero con el salto del caballo: dos casillas arriba y una a la derecha. -->
<template>
  <svg viewBox="0 0 500 500" aria-hidden="true" class="block h-auto w-full rounded-2xl">
    <rect
      v-for="s in squares"
      :key="`${s.col}-${s.row}`"
      :x="s.col * 100"
      :y="s.row * 100"
      width="100"
      height="100"
      :fill="s.dark ? '#1F2A44' : '#EFE2C8'"
    />
    <rect x="200" y="100" width="100" height="100" fill="#E9B44C" />
    <path d="M150 350V150H222" fill="none" stroke="#E9B44C" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 17" />

    <g fill="#B8431F" stroke="#FBF6EC">
      <ChessPiece type="rook" transform="translate(300 0)" />
      <ChessPiece type="pawn" transform="translate(400 100)" />
      <ChessPiece type="pawn" transform="translate(300 200)" />
    </g>
    <g fill="#FBF6EC" stroke="#1F2A44">
      <ChessPiece type="pawn" transform="translate(0 300)" />
      <ChessPiece type="pawn" transform="translate(200 300)" />
      <ChessPiece type="pawn" transform="translate(400 300)" />
      <ChessPiece type="rook" transform="translate(0 400)" />
      <g class="knight">
        <ChessPiece type="knight" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
/* Por defecto, el caballo ya completó su jugada. */
.knight {
  transform: translate(200px, 100px);
}

@media (prefers-reduced-motion: no-preference) {
  .knight {
    animation: jump 1.6s 0.6s cubic-bezier(0.65, 0, 0.35, 1) backwards;
  }
}

@keyframes jump {
  from { transform: translate(100px, 300px); }
  65% { transform: translate(100px, 100px); }
  to { transform: translate(200px, 100px); }
}
</style>
