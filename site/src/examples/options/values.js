import { createChart } from 'abscisse'

const data = [
  { month: '2026-01', cups: 412 },
  { month: '2026-02', cups: 436 },
  { month: '2026-03', cups: 471 },
  { month: '2026-04', cups: 538 },
]

const spec = {
  kind: 'bar',
  x: { field: 'month' },
  y: [{ field: 'cups' }],
}

const options = {
  valueLabels: { show: 'all' },
}

createChart(document.getElementById('chart'), { data, spec, options })
