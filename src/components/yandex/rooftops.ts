type Paint = CanvasRenderingContext2D

export function clouds(g: Paint, hour: number, sun: string) {
  for (let i = 0; i < 18; i++) {
    const x = ((i * 241 + hour * 29) % 1610) - 85
    const y = -86 + ((i * 47) % 260)
    g.save()
    g.translate(x, y)
    g.scale(0.65 + (i % 5) / 6, 0.8 + (i % 3) / 2)
    const cloud = g.createLinearGradient(0, -16, 0, 4)
    cloud.addColorStop(0, sun + '06')
    cloud.addColorStop(0.78, sun + '55')
    cloud.addColorStop(1, sun + '02')
    g.fillStyle = cloud
    g.beginPath()
    g.moveTo(-100, 0)
    g.bezierCurveTo(-35, -4, -57, -14, -24, -11)
    g.quadraticCurveTo(2, -24, 25, -9)
    g.bezierCurveTo(68, -10, 40, -5, 113, -4)
    g.lineTo(37, -1)
    g.lineTo(67, 1)
    g.lineTo(-19, 2)
    g.lineTo(3, -2)
    g.fill()
    g.restore()
  }
}

export function rooftops(
  g: Paint,
  i: number,
  x: number,
  y: number,
  width: number,
  color: string,
  hour: number,
) {
  g.save()
  g.translate(x, y)
  g.fillStyle = color
  g.fillRect(-2, -1, width + 4, 6)
  g.fillRect(9, -23, 11, 24)
  g.fillRect(7, -24, 15, 4)
  if (i % 3 === 0) {
    g.fillRect(width - 23, -33, 5, 35)
    g.fillRect(width - 20, -46, 2, 17)
    g.fillStyle = '#ef6d47'
    g.fillRect(width - 20, -47, 3, 3)
  }
  g.fillStyle = '#1c153858'
  g.fillRect(0, 4, width, 5)
  g.fillRect(9, -21, 7, 21)
  g.fillStyle = '#ffcc7ea6'
  g.fillRect(0, -1, width, 2)
  g.fillRect(18, -23, 2, 19)
  for (let k = 0; k < 9; k++) {
    g.fillStyle = '#ffc68740'
    g.fillRect(width * 0.68, 17 + 18 * k, width * 0.32, 1.5)
    g.fillStyle = k % 3 === 1 && hour > 3 ? '#ffc079' : '#0e142657'
    g.fillRect(width * 0.8, 8 + 18 * k, width * 0.13, 9)
  }
  if (i % 3 === 1) {
    g.strokeStyle = '#23243c'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(width - 9, 1)
    g.lineTo(width - 9, -15)
    g.quadraticCurveTo(width + 43, 22, width + 120, -14)
    g.stroke()
  }
  g.restore()
}

export function shafts(
  g: Paint,
  x: number,
  y: number,
  sun: string,
  hour: number,
) {
  g.save()
  g.translate(x, y)
  g.globalAlpha = hour < 5 ? 1 : 0.27
  const glow = g.createRadialGradient(0, 0, 36, 0, 0, 415)
  glow.addColorStop(0, sun + '30')
  glow.addColorStop(0.47, '#ffbf7340')
  glow.addColorStop(1, '#ffac6000')
  g.fillStyle = glow
  g.fillRect(-415, -415, 830, 830)
  g.rotate(1.24)
  g.globalAlpha *= 0.65
  for (const [angle, width] of [
    [0.21, 0.07],
    [0.52, 0.015],
    [0.65, 0.19],
    [0.94, 0.04],
    [1.05, 0.11],
  ]) {
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, 420, angle, angle + width)
    g.fill()
  }
  g.restore()
}
