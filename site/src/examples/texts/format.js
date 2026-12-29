import { createChart } from 'abscisse'

const number = new Intl.NumberFormat('fr')
const date = (options) => new Intl.DateTimeFormat('fr', { ...options, timeZone: 'UTC' })
const short = date({ month: 'short' })
const long = date({ month: 'long', year: 'numeric' })

const format = (value, field, place) => {
  if (place === 'share') return `${number.format(value)} %`
  if (typeof value === 'number') return number.format(value)
  // The year, under its months
  if (place === 'tier') return value
  // Along the axis, the month alone; elsewhere, with its year
  return (place === 'tick' ? short : long).format(new Date(value))
}

const data = [
  { month: '2026-01', tasses: 4120 },
  { month: '2026-02', tasses: 3660 },
  { month: '2026-03', tasses: 5080 },
]

const spec = {
  kind: 'bar',
  x: { field: 'month', type: 'date' },
  y: [{ field: 'tasses' }],
}

createChart(document.getElementById('chart'), { data, spec, format })
