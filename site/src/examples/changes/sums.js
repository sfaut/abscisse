import { createChart } from 'abscisse'

const data = [
  { sold_at: '2026-01-05', shop: 'Port', cups: 3 },
  { sold_at: '2026-01-20', shop: 'Park', cups: 2 },
  { sold_at: '2026-02-03', shop: 'Port', cups: 4 },
  { sold_at: '2026-02-14', shop: 'Market', cups: 4 },
  { sold_at: '2026-03-02', shop: 'Park', cups: 3 },
  { sold_at: '2026-03-28', shop: 'Port', cups: 2 },
]

const spec = {
  kind: 'bar',
  // Also 'day', 'week', 'quarter', 'year'…
  x: { field: 'sold_at', period: 'month' },
  // Also 'avg', 'count', 'min', 'max'
  y: [{ field: 'cups', compute: 'sum' }],
}

createChart(document.getElementById('chart'), { data, spec })
