<script setup lang="ts">
const items = [
  { title: 'Cursos de ajedrez', text: 'Clases para que niñas y niños aprendan a jugar y a pensar antes de mover.' },
  { title: 'Tableros y piezas', text: 'Juegos completos para practicar en clase y jugar con amigos.' },
  { title: 'Libros de ajedrez', text: 'Lecturas y problemas para seguir aprendiendo en casa.' },
  { title: 'Capacitación', text: 'Preparación para quienes enseñan ajedrez a los grupos.' },
]
</script>

<template>
  <section aria-labelledby="impact-title" class="wrap pb-20 lg:pb-28">
    <div class="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
      <div>
        <h2 id="impact-title" class="text-3xl font-bold sm:text-4xl">En qué se usa tu donativo</h2>
        <p class="mt-4 max-w-md text-lg">Tu apoyo paga lo que hace falta para aprender ajedrez.</p>
      </div>
      <ul class="board grid overflow-hidden rounded-2xl sm:grid-cols-2">
        <li v-for="item in items" :key="item.title" class="flex flex-col justify-center p-6 sm:min-h-48 sm:p-8">
          <h3 class="text-2xl font-bold">{{ item.title }}</h3>
          <p class="mt-2 leading-relaxed">{{ item.text }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
@reference "~/assets/css/main.css";

/* Casillas alternadas: en una columna 1-0-1-0, en dos columnas 1-0-0-1. */
.board li {
  @apply bg-sand text-ink;
}

.board li:nth-child(odd) {
  @apply bg-ink text-cream;
}

@media (width >= 40rem) {
  .board li:nth-child(3) {
    @apply bg-sand text-ink;
  }

  .board li:nth-child(4) {
    @apply bg-ink text-cream;
  }
}
</style>
