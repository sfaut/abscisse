const spec = {
  kind: 'bar',
  x: { field: 'shop' },
  y: [{ field: 'cups', compute: 'sum' }],
}

createChart(document.getElementById('chart'), { data, spec })
