<script setup lang="ts">
import { type AdminDonation, formatDay, formatMoney, methodLabel, statusLabel, toCSV } from '#shared/admin'

const props = defineProps<{ donations: AdminDonation[], today: string }>()
const PAGE_SIZE = 25

const status = ref('')
const search = ref('')
const page = ref(1)

const statuses = computed(() => [...new Set(props.donations.map(d => d.status))].sort())
const rows = computed(() => props.donations.filter(d =>
  (!status.value || d.status === status.value) && d.id.includes(search.value.trim()),
))
const pages = computed(() => Math.max(1, Math.ceil(rows.value.length / PAGE_SIZE)))
const visible = computed(() => rows.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))

watch([status, search, () => props.donations], () => { page.value = 1 })
// Al cambiar de periodo puede desaparecer el estado elegido
watch(statuses, (list) => { if (!list.includes(status.value)) status.value = '' })

function download() {
  // El BOM hace que Excel respete los acentos
  const url = URL.createObjectURL(new Blob(['﻿', toCSV(rows.value)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `donaciones-ventura-${props.today}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-end gap-4">
      <label class="grid gap-1 font-semibold">
        Estado
        <select v-model="status" class="field">
          <option value="">Todos</option>
          <option v-for="s in statuses" :key="s" :value="s">{{ statusLabel(s) }}</option>
        </select>
      </label>
      <label class="grid gap-1 font-semibold">
        Número de operación
        <input v-model="search" type="search" inputmode="numeric" class="field">
      </label>
      <button type="button" class="btn-quiet sm:ml-auto" :disabled="!rows.length" @click="download">Descargar CSV</button>
    </div>

    <p class="mt-4" aria-live="polite">{{ rows.length }} {{ rows.length === 1 ? 'operación' : 'operaciones' }}</p>
    <div v-if="rows.length" class="mt-2 overflow-x-auto" tabindex="0" role="region" aria-label="Tabla de donaciones">
      <table class="data-table">
        <thead>
          <tr>
            <th scope="col">Fecha</th>
            <th scope="col">Operación</th>
            <th scope="col">Estado</th>
            <th scope="col">Medio de pago</th>
            <th scope="col" class="num">Monto</th>
            <th scope="col" class="num">Comisión</th>
            <th scope="col" class="num">Neto</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in visible" :key="d.id">
            <td>{{ formatDay(d.day) }}, {{ d.time }}</td>
            <td>{{ d.id }}</td>
            <td><AdminStatusBadge :status="d.status" /></td>
            <td>{{ methodLabel(d.method) }}</td>
            <td class="num">{{ formatMoney(d.amount) }}</td>
            <td class="num">{{ formatMoney(d.fee) }}</td>
            <td class="num font-semibold">{{ formatMoney(d.net) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="mt-2">No hay operaciones con estos filtros.</p>

    <nav v-if="pages > 1" class="mt-4 flex items-center gap-3 sm:gap-4" aria-label="Páginas de donaciones">
      <button type="button" class="btn-quiet max-sm:px-3" :disabled="page === 1" @click="page--">Anterior</button>
      <span class="whitespace-nowrap">Página {{ page }} de {{ pages }}</span>
      <button type="button" class="btn-quiet max-sm:px-3" :disabled="page === pages" @click="page++">Siguiente</button>
    </nav>
  </div>
</template>
