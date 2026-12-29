// <button id="sort">The greatest first</button>
document.getElementById('sort').onclick = () => {
  chart.update({ spec: { ...spec, sort: 'value' } })
}
