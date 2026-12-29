import { createChart } from 'abscisse'

const data = [
  { month: '2026-01', nb_cup: 412, nb_cake: 96 },
  { month: '2026-02', nb_cup: 366, nb_cake: 81 },
  { month: '2026-03', nb_cup: 508, nb_cake: 134 },
]

const spec = {
  kind: 'bar',
  x: { field: 'month' },
  y: [
    { field: 'nb_cup', label: 'Cups' },
    { field: 'nb_cake', label: 'Cakes' },
  ],
}

createChart(document.getElementById('chart'), { data, spec })
