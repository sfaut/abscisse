import { createChart } from 'abscisse'

const data = [{ load: 67 }]

const spec = {
  kind: 'gauge',
  y: [{ field: 'load' }],
}

const options = {
  gauge: { max: 100, targets: [{ at: 75, label: 'Limit' }] },
}

createChart(document.getElementById('chart'), { data, spec, options })
