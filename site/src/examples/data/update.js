const chart = createChart(document.getElementById('chart'), { data, spec })

data.push({ shop: 'Market', cups: 6 })
chart.update({ data })
