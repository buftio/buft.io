const outline = [
  [0.035, 0.105], [0.118, 0.032], [0.74, 0.019], [0.918, 0.043],
  [0.977, 0.12], [0.989, 0.69], [0.971, 0.928], [0.879, 0.974],
  [0.405, 0.986], [0.088, 0.958], [0.019, 0.882], [0.013, 0.42],
]

export function createStoneRenderer(canvas, carving) {
  const context = canvas.getContext('2d')
  const { W, H, n, cur, start, grain, zone } = carving
  const image = context.createImageData(W, H)
  const pixels = image.data
  const face = new Float32Array(n)
  const texture = new Float32Array(n)
  const guide = new Uint8Array(n)
  const edges = outline.map(([x, y], i) => {
    const next = outline[(i + 1) % outline.length]
    const dx = (next[0] - x) * W
    const dy = (next[1] - y) * H
    const length = Math.hypot(dx, dy)
    const nx = -dy / length
    const ny = dx / length
    return { x: x * W, y: y * H, nx, ny, light: nx * 17 + ny * 29 }
  })

  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      let distance = Infinity
      let light = 0
      for (const edge of edges) {
        const depth = (x - edge.x) * edge.nx + (y - edge.y) * edge.ny
        if (depth < distance) {
          distance = depth
          light = edge.light
        }
      }

      const noise = grain[i] - 0.5
      distance += Math.sin(x * 0.37 + y * 0.29) * 0.9 + noise * 1.5
      if (distance <= -0.5) continue

      pixels[i * 4 + 3] = Math.min(255, 255 * (0.5 + distance))
      const bevel = Math.max(0, 1 - distance / (light < 0 ? 25 : 12))
      const rim = Math.max(0, 1 - distance / 2.5)
      const falloff = ((x / W - 0.32) ** 2 + (y / H - 0.2) ** 2) * 49
      face[i] = 174 - falloff + bevel * (light - 31) + rim * light * 0.8
      const bedding = Math.sin(y * 0.087 + x * 0.043 + 380 * (start[i] - 1))
      texture[i] = noise * 27 + (start[i] - 1.02) * 415 + 4 * bedding
      if (!zone[i] && (x + y * 2) % 12 < 8) {
        guide[i] = zone[i - 2] || zone[i + 2] || zone[i - W * 2] || zone[i + W * 2] ? 1 : 0
      }
    }
  }

  return function drawStone(revealed) {
    const guideShade = 22 * Math.max(0, 1 - revealed)
    for (let y = 1; y < H - 1; y++) {
      const above = Math.max(0, y - 5) * W
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x
        const p = i * 4
        if (!pixels[p + 3]) continue

        const height = cur[i]
        const cut = start[i] - height
        const polished = Math.min(1, cut * 3.1)
        const right = cur[i + 1] - cur[i - 1]
        const down = cur[i + W] - cur[i - W]
        const slope = (right * 320 + down * 390) / (1 + (right * right + down * down) * 32)
        const shadow = Math.max(0, Math.max(cur[above + x], cur[i - Math.min(x, 4)]) - height)
        const patina = texture[i] * (1 - polished * 0.66)
        const brightness = face[i] + patina + slope - 67 * cut - 52 * shadow - guide[i] * guideShade
        pixels[p] = brightness + 16 + polished * 11
        pixels[p + 1] = brightness + 2 + polished * 7
        pixels[p + 2] = brightness - 20 + polished * 5
      }
    }
    context.putImageData(image, 0, 0)
  }
}
