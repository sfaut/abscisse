import { createChart } from 'abscisse'

const data = [
  { month: '2026-01', cups: 412, cakes: 96 },
  { month: '2026-02', cups: 436, cakes: 128 },
  { month: '2026-03', cups: 471, cakes: 119 },
  { month: '2026-04', cups: 538, cakes: 164 },
]

const spec = {
  kind: 'bar',
  x: { field: 'month' },
  y: [{ field: 'cups' }, { field: 'cakes' }],
}

const options = {
  colors: ['#4c7dc7', '#bc5b5b'],
  colorsByName: { cakes: '#de3a46' },
}

createChart(document.getElementById('chart'), { data, spec, options })
