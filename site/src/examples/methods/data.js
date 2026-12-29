// <button id="add">One more row</button>
document.getElementById('add').onclick = () => {
  data.push({ shop: `Stand ${data.length - 2}`, cups: 180 })
  chart.update({ data })
}
