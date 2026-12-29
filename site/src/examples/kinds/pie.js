import { createChart } from 'abscisse'

const data = [
  { shop: 'Port', cups: 412 },
  { shop: 'Park', cups: 366 },
  { shop: 'Market', cups: 248 },
]

const spec = {
  kind: 'pie',
  x: { field: 'shop' },
  y: [{ field: 'cups' }],
}

const options = {
  pie: { hole: 0.6, center: 'total' },
}

createChart(document.getElementById('chart'), { data, spec, options })
