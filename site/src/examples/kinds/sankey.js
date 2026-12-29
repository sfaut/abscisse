import { createChart } from 'abscisse'

const data = [
  { from: 'Web', to: 'Port', cups: 260 },
  { from: 'Web', to: 'Park', cups: 150 },
  { from: 'Counter', to: 'Port', cups: 160 },
  { from: 'Counter', to: 'Park', cups: 220 },
  { from: 'Counter', to: 'Market', cups: 130 },
]

const spec = {
  kind: 'sankey',
  x: { field: 'from' },
  y: [{ field: 'cups' }],
  series: { field: 'to' },
}

const options = {
  sankey: { opacity: 0.6 },
}

createChart(document.getElementById('chart'), { data, spec, options })
