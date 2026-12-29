import { createChart } from 'abscisse'

const data = [
  { day: 'Monday', hour: 8, cups: 32 },
  { day: 'Monday', hour: 9, cups: 54 },
  { day: 'Monday', hour: 10, cups: 41 },
  { day: 'Tuesday', hour: 8, cups: 28 },
  { day: 'Tuesday', hour: 9, cups: 61 },
  { day: 'Tuesday', hour: 10, cups: 47 },
]

const spec = {
  kind: 'heatmap',
  x: { field: 'hour' },
  y: [{ field: 'cups' }],
  series: { field: 'day' },
}

const options = {
  valueLabels: { show: 'all' },
  heatmap: { gap: 4 },
}

createChart(document.getElementById('chart'), { data, spec, options })
