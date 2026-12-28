import { createChart } from 'abscisse'

const data = [
  { shop: 'Port', cups: 412 },
  { shop: 'Park', cups: 366 },
  { shop: 'Market', cups: 248 },
]

const spec = {
  kind: 'bar',
  x: { field: 'shop' },
  // The rows have no "cup": the column is "cups"
  y: [{ field: 'cup' }],
}

createChart(document.getElementById('chart'), { data, spec })
