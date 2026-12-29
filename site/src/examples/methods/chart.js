import { createChart } from 'abscisse'

const data = [
  { shop: 'Port', cups: 366 },
  { shop: 'Park', cups: 412 },
  { shop: 'Market', cups: 248 },
]

const spec = {
  kind: 'bar',
  x: { field: 'shop' },
  y: [{ field: 'cups' }],
}

const chart = createChart(document.getElementById('chart'), { data, spec })
