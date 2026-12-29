import { createChart } from 'abscisse'

const data = [
  { year: '2024', shop: 'Port', cups: 412 },
  { year: '2024', shop: 'Park', cups: 366 },
  { year: '2024', shop: 'Market', cups: 248 },
  { year: '2025', shop: 'Port', cups: 398 },
  { year: '2025', shop: 'Park', cups: 421 },
  { year: '2025', shop: 'Market', cups: 305 },
  { year: '2026', shop: 'Port', cups: 340 },
  { year: '2026', shop: 'Park', cups: 455 },
  { year: '2026', shop: 'Market', cups: 387 },
]

const spec = {
  kind: 'ranking',
  x: { field: 'year' },
  y: [{ field: 'cups' }],
  series: { field: 'shop' },
}

const options = {
  ranking: { width: 5 },
}

createChart(document.getElementById('chart'), { data, spec, options })
