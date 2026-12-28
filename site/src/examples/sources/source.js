import { createChart, tableFromRows } from 'abscisse'

const data = {
  // What the server can compute
  capabilities: {
    computes: ['sum', 'avg', 'count'],
    periods: ['month', 'year'],
  },
  // Called with the question of the chart
  async read(query, signal) {
    const answer = await fetch('/figures', {
      method: 'POST',
      body: JSON.stringify(query),
      signal,
    })
    if (!answer.ok) throw new Error('The server does not answer')
    return tableFromRows(await answer.json(), query)
  },
}

const spec = {
  kind: 'bar',
  x: { field: 'sold_at', period: 'month' },
  y: [{ field: 'cups', compute: 'sum' }],
}

createChart(document.getElementById('chart'), { data, spec })
