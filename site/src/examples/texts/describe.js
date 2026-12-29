import { createChart } from 'abscisse'

const french = {
  'axes-beyond-bounds': 'Valeurs au-delà des bornes des axes : {count}',
  empty: 'Rien à dessiner',
}

// A code without a text stays in English
const describe = ({ code, values }) =>
  french[code]?.replace(/\{(\w+)\}/g, (_, name) => values[name])

const data = [
  { month: '2026-01', cups: 412 },
  { month: '2026-02', cups: 366 },
  { month: '2026-03', cups: 508 },
]

const spec = {
  kind: 'line',
  x: { field: 'month' },
  y: [{ field: 'cups' }],
}

const options = { axes: { y: { max: 450 } } }

createChart(document.getElementById('chart'), { data, spec, options, describe })
