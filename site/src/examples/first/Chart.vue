<script setup>
import { AbscisseChart } from 'abscisse/vue'

const data = [
  { shop: 'Port', cups: 412 },
  { shop: 'Park', cups: 366 },
  { shop: 'Market', cups: 248 },
]

const spec = {
  kind: 'bar',
  x: { field: 'shop' },
  y: [{ field: 'cups' }],
}
</script>

<template>
  <AbscisseChart :data :spec style="height: 20rem" />
</template>
