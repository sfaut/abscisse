import { createChart } from 'abscisse'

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

const options = {
  title: { text: 'Cups sold in March' },
  // The value of each bar, above it
  valueLabels: { show: 'all' },
  colors: ['#885eb1'],
}

createChart(document.getElementById('chart'), { data, spec, options })
