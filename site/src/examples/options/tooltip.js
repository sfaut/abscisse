import { createChart } from 'abscisse'

const data = [
  { month: '2026-01', cups: 412, cakes: 96 },
  { month: '2026-02', cups: 436, cakes: 128 },
  { month: '2026-03', cups: 471, cakes: 119 },
  { month: '2026-04', cups: 538, cakes: 164 },
]

const spec = {
  kind: 'line',
  x: { field: 'month' },
  y: [{ field: 'cups' }, { field: 'cakes' }],
}

const options = {
  tooltip: { place: 'beside', total: true },
  guides: {
    x: { line: 'dashed', label: true },
    y: { line: 'none' },
  },
}

createChart(document.getElementById('chart'), { data, spec, options })
