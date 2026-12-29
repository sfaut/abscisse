import { createChart } from 'abscisse'

const data = [
  { shop: 'Port', people: 46 },
  { shop: 'Park', people: 31 },
  { shop: 'Market', people: 15 },
  { shop: 'Station', people: 8 },
]

const spec = {
  kind: 'unit',
  x: { field: 'shop' },
  y: [{ field: 'people' }],
}

const options = {
  unit: { layout: 'half-circle' },
}

createChart(document.getElementById('chart'), { data, spec, options })
