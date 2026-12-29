import { createChart } from 'abscisse'

const data = [
  { sold_at: '2026-01-20', cups: 124 },
  { sold_at: '2026-02-11', cups: 436 },
  { sold_at: '2026-03-09', cups: 471 },
  { sold_at: '2026-04-15', cups: 212 },
]

const spec = {
  kind: 'line',
  x: { field: 'sold_at', period: 'month' },
  y: [{ field: 'cups', compute: 'sum' }],
}

const options = {
  size: { width: 320, height: 200 },
  interactive: true,
  edges: 'full',
  crowdedAbove: 30,
}

createChart(document.getElementById('chart'), { data, spec, options })
