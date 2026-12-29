import { createChart } from 'abscisse'

const data = {
  price: [4, 6, 7, 7.5, 8, 9, 9.5, 11, 12, 12.5, 13, 14, 18, 22, 23, 31],
}

const spec = {
  kind: 'histogram',
  x: { field: 'price', bins: { width: 5 } },
  y: [{ field: 'price', compute: 'count' }],
}

const options = {
  histogram: { empty: 'zero' },
}

createChart(document.getElementById('chart'), { data, spec, options })
