import { createChart, type ChartSpec } from 'abscisse'

interface Sale {
  shop: string
  cups: number
}

const data: Sale[] = [
  { shop: 'Port', cups: 412 },
  { shop: 'Park', cups: 366 },
  { shop: 'Market', cups: 248 },
]

const spec: ChartSpec = {
  kind: 'bar',
  x: { field: 'shop' },
  y: [{ field: 'cups' }],
}

createChart(document.getElementById('chart')!, { data, spec })
