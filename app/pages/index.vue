<script setup lang="ts">
const { siteUrl } = useRuntimeConfig().public
const title = 'Fundación VENTURA | Ajedrez para niñas y niños'
const description = 'Dona a la Fundación VENTURA y ayuda a llevar cursos, tableros y libros de ajedrez a más niñas y niños.'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'website',
  ogLocale: 'es_MX',
  ogUrl: `${siteUrl}/`,
  ogImage: `${siteUrl}/og.png`,
  ogImageAlt: 'Fundación VENTURA: tablero de ajedrez con un caballo en movimiento',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <AppHeader />
    <main>
      <HeroSection />
      <ImpactSection />
      <HowToDonate />
      <DonateCta />
    </main>
    <AppFooter />
  </div>
</template>
