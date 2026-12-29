import { createChart } from 'abscisse'

const data = [
  { month: '2026-01', cups: 412 },
  { month: '2026-02', cups: 436 },
  { month: '2026-03', cups: 471 },
  { month: '2026-04', cups: 538 },
]

const spec = {
  kind: 'line',
  x: { field: 'month' },
  y: [{ field: 'cups' }],
}

const options = {
  axes: {
    x: { grid: true },
    y: { title: 'Cups', min: 400 },
  },
  references: [{ axis: 'y', at: 500, label: 'Target' }],
}

createChart(document.getElementById('chart'), { data, spec, options })
