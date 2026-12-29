import { createChart } from 'abscisse'

const data = [
  { shop: 'Port', cups: 412, cakes: 96 },
  { shop: 'Park', cups: 366, cakes: 81 },
  { shop: 'Market', cups: 248, cakes: 134 },
]

const spec = {
  kind: 'bar',
  x: { field: 'shop' },
  y: [{ field: 'cups' }, { field: 'cakes' }],
  stack: 'value',
}

const options = {
  bar: { maxWidth: 80, cornerRadius: 4 },
}

createChart(document.getElementById('chart'), { data, spec, options })
