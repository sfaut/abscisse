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

createChart(document.getElementById('chart'), { data, spec })
