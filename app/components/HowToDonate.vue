<script setup lang="ts">
const steps = [
  { title: 'Elige un monto', text: 'Puedes donar $50, $100, $200 o la cantidad que prefieras.' },
  { title: 'Paga en Mercado Pago', text: 'Completas el pago en su sitio. Nosotros no vemos los datos de tu tarjeta.' },
  { title: 'Recibe la confirmación', text: 'Al terminar regresas aquí y te mostramos el resultado de tu donativo.' },
]
</script>

<template>
  <section aria-labelledby="how-title" class="wrap pb-20 lg:pb-28">
    <h2 id="how-title" class="text-3xl font-bold sm:text-4xl">Cómo donar</h2>
    <ol class="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
      <li v-for="(step, i) in steps" :key="step.title" class="border-t-2 border-ink pt-5">
        <h3 class="text-xl font-bold">
          <span aria-hidden="true">{{ i + 1 }}. </span>{{ step.title }}
        </h3>
        <p class="mt-2 leading-relaxed">{{ step.text }}</p>
      </li>
    </ol>
  </section>
</template>
