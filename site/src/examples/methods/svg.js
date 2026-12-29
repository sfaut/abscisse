// <button id="svg">Save as SVG</button>
document.getElementById('svg').onclick = () => {
  const svg = chart.toSvg({ width: 800, height: 450 })
  const link = document.createElement('a')
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`
  link.download = 'chart.svg'
  link.click()
}
