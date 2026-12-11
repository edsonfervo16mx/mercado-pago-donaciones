<script setup lang="ts">
useSeoMeta({
  title: 'Donar | Fundación VENTURA',
  description: 'Elige cuánto quieres donar para llevar el ajedrez a más niñas y niños.',
})
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <AppHeader />
    <main class="wrap grow pt-8 pb-16">
      <div class="mx-auto max-w-lg">
        <h1 class="text-4xl font-extrabold tracking-tight sm:text-5xl">Haz tu donativo</h1>
        <p class="mt-4 mb-8 text-lg">Ayudas a llevar cursos, tableros y libros de ajedrez a más niñas y niños.</p>
        <DonationForm />
      </div>
    </main>
    <AppFooter />
  </div>
</template>
