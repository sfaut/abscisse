const spec = {
  kind: 'bar',
  x: { field: 'shop' },
  // The cups of each shop, added up
  y: [{ field: 'cups', compute: 'sum' }],
}

createChart(document.getElementById('chart'), { data, spec })
