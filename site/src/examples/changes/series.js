import { createChart } from 'abscisse'

const data = [
  { month: '2026-01', shop: 'Port', cups: 62 },
  { month: '2026-01', shop: 'Park', cups: 88 },
  { month: '2026-02', shop: 'Port', cups: 84 },
  { month: '2026-02', shop: 'Park', cups: 97 },
  { month: '2026-03', shop: 'Port', cups: 132 },
  { month: '2026-03', shop: 'Park', cups: 104 },
]

const spec = {
  kind: 'line',
  x: { field: 'month' },
  y: [{ field: 'cups' }],
  // One line per shop
  series: { field: 'shop' },
}

createChart(document.getElementById('chart'), { data, spec })
