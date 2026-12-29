import { createChart } from 'abscisse'

const data = [
  { step: 'Visits', visitors: 1840 },
  { step: 'Baskets', visitors: 730 },
  { step: 'Orders', visitors: 410 },
  { step: 'Payments', visitors: 365 },
]

const spec = {
  kind: 'funnel',
  x: { field: 'step' },
  y: [{ field: 'visitors' }],
}

const options = {
  funnel: { shares: 'first' },
}

createChart(document.getElementById('chart'), { data, spec, options })
