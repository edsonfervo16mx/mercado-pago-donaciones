<template>
  <section class="wrap grid items-center gap-10 pt-8 pb-16 md:grid-cols-2 lg:gap-16 lg:pt-12 lg:pb-24">
    <div>
      <h1 class="text-[2.75rem] leading-none font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
        Fundación VENTURA
      </h1>
      <p class="mt-6 max-w-md text-xl leading-relaxed">
        Cada jugada abre un futuro. Llevamos el ajedrez a más niñas y niños.
      </p>
      <NuxtLink to="/donar" class="btn-donate mt-8 min-h-14 px-8 text-lg">Donar ahora</NuxtLink>
    </div>
    <KnightBoard />
  </section>
</template>
