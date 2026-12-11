<template>
  <header class="wrap flex items-center justify-between gap-4 py-4">
    <NuxtLink to="/" class="flex items-center gap-2 font-display text-lg leading-tight font-bold">
      <svg viewBox="15 5 70 88" aria-hidden="true" class="h-9 w-7 shrink-0 fill-ink stroke-ink">
        <ChessPiece type="knight" />
      </svg>
      Fundación VENTURA
    </NuxtLink>
    <NuxtLink v-if="!$route.path.startsWith('/donar')" to="/donar" class="btn-donate px-5">Donar</NuxtLink>
  </header>
</template>
