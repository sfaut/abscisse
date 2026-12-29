// <button id="png">Save as PNG</button>
document.getElementById('png').onclick = async () => {
  const image = new Image()
  const svg = chart.toSvg({ width: 800, height: 450 })
  image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`
  await image.decode()

  // Twice as many pixels, for a sharp image
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 900
  const pen = canvas.getContext('2d')
  // The drawing has no background: that of the page goes under it
  pen.fillStyle = getComputedStyle(document.body).backgroundColor
  pen.fillRect(0, 0, 1600, 900)
  pen.drawImage(image, 0, 0, 1600, 900)

  const link = document.createElement('a')
  link.href = canvas.toDataURL('image/png')
  link.download = 'chart.png'
  link.click()
}
