const stop = chart.on('pick', ({ x }) => console.log(x))

// Later
stop()
