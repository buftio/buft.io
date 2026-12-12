const colors = ['#e1cbad', '#b3a088', '#9a8265', '#f0d9b8']

export function createChips(canvas, width, height) {
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  const chips = []

  function scatter(x, y, removed) {
    const count = Math.min(5, Math.ceil(removed / 12))
    for (let i = 0; i < count && chips.length < 110; i++) {
      const size = 0.55 + Math.random() ** 2 * 3
      const life = 0.22 + Math.random() * 0.28
      chips.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 132,
        vy: -17 - Math.random() * 90,
        size,
        life,
        age: 0,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 14,
        color: colors[Math.floor(Math.random() * colors.length)],
      })
    }
  }

  function draw(dt) {
    context.clearRect(0, 0, width, height)
    for (let i = chips.length - 1; i >= 0; i--) {
      const chip = chips[i]
      chip.age += dt
      if (chip.age >= chip.life) {
        chips.splice(i, 1)
        continue
      }

      chip.vy += 240 * dt
      chip.x += chip.vx * dt
      chip.y += chip.vy * dt
      chip.angle += chip.spin * dt
      const ux = Math.cos(chip.angle) * chip.size
      const uy = Math.sin(chip.angle) * chip.size
      context.globalAlpha = 0.9 * (1 - (chip.age / chip.life) ** 2)
      context.fillStyle = chip.color
      context.beginPath()
      context.moveTo(chip.x + ux, chip.y + uy)
      context.lineTo(chip.x - uy * 0.75, chip.y + ux * 0.75)
      context.lineTo(chip.x - ux, chip.y - uy)
      context.lineTo(chip.x + uy * 0.45, chip.y - ux * 0.45)
      context.fill()
    }
    return chips.length > 0
  }

  function clear() {
    chips.length = 0
    context.clearRect(0, 0, width, height)
  }

  return { scatter, draw, clear }
}
