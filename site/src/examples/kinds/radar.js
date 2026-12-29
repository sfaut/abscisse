import { createChart } from 'abscisse'

const data = [
  { criterion: 'Welcome', port: 82, park: 64 },
  { criterion: 'Choice', port: 58, park: 88 },
  { criterion: 'Prices', port: 71, park: 75 },
  { criterion: 'Advice', port: 90, park: 52 },
  { criterion: 'Comfort', port: 66, park: 79 },
]

const spec = {
  kind: 'radar',
  x: { field: 'criterion' },
  y: [{ field: 'port' }, { field: 'park' }],
}

const options = {
  axes: { y: { max: 100 } },
  radar: { points: 'all' },
}

createChart(document.getElementById('chart'), { data, spec, options })
