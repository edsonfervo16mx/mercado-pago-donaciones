---
# Se carga solo al trabajar con archivos de prueba.
paths:
  - "tests/**/*.test.ts"
---

# Reglas de pruebas

- Importa `describe`, `it` y `expect` de `vitest`.
- Importa el código con rutas relativas (`../shared/donation`), porque vitest no conoce `#shared`.
- Escribe los nombres en español y describe el comportamiento: "rechaza montos con decimales".
- Para varios casos parecidos usa `it.each`.
- Prueba los límites: justo en el borde y justo afuera.
- No llames a Mercado Pago ni uses datos reales.
- Si una prueba falla, busca la causa. No la borres ni la debilites para que pase.

Hoy solo se prueba lógica pura. No hay herramientas para probar endpoints ni componentes Vue: si hacen falta, propónlas antes de instalarlas.
