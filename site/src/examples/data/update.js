const chart = createChart(document.getElementById('chart'), { data, spec })

// Later, with one more row
data.push({ shop: 'Market', cups: 6 })
chart.update({ data })
