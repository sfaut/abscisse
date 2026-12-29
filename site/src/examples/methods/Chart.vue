<script setup>
import { AbscisseChart } from 'abscisse/vue'
import { ref, useTemplateRef } from 'vue'

const data = ref([
  { shop: 'Port', cups: 366 },
  { shop: 'Park', cups: 412 },
  { shop: 'Market', cups: 248 },
])

const spec = {
  kind: 'bar',
  x: { field: 'shop' },
  y: [{ field: 'cups' }],
}

const picked = ref()
const state = ref()
const chart = useTemplateRef('chart')

const add = () => data.value.push({ shop: 'Station', cups: 180 })
const copy = () => navigator.clipboard.writeText(chart.value.toSvg({ width: 800, height: 450 }))
</script>

<template>
  <AbscisseChart
    ref="chart"
    :data
    :spec
    style="height: 20rem"
    @pick="picked = $event.x"
    @state="state = $event.state"
  />
  <button @click="add">One more row</button>
  <button @click="copy">Copy the SVG</button>
  <p>{{ state }} {{ picked }}</p>
</template>
