// <output id="picked">Nothing yet</output>
chart.on('pick', ({ x }) => {
  document.getElementById('picked').value = x
})
