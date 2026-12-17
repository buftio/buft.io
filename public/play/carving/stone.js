import { gilding } from './gilding.js'

const outline = [
  [0.035, 0.105],
  [0.118, 0.032],
  [0.74, 0.019],
  [0.918, 0.043],
  [0.977, 0.12],
  [0.989, 0.69],
  [0.971, 0.928],
  [0.879, 0.974],
  [0.405, 0.986],
  [0.088, 0.958],
  [0.019, 0.882],
  [0.013, 0.42],
]

export function createStoneRenderer(canvas, carving) {
  const context = canvas.getContext('2d')
  const { W, H, n, cur, start, grain, zone } = carving
  const image = context.createImageData(W, H)
  const pixels = image.data
  const face = new Float32Array(n)
  const texture = new Float32Array(n)
  const { trim, seal, gold } = gilding(carving)
  const glimmer = new Float32Array(n)
  const reflection = new Float32Array(n)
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
      const chip = Math.sin(x * 0.044 + y * 0.083 + start[i] * 29) * 4
      const edge = Math.max(0, 1 - (distance + chip) / 19)
      face[i] =
        106 -
        falloff * 1.38 +
        bevel * (light - 28) +
        rim * light * 1.6 +
        edge * light
      const fault =
        x * 0.035 -
        y * 0.018 +
        Math.sin(y * 0.023 + x * 0.048) +
        185 * (start[i] - 1)
      const quartz = Math.max(0, 1 - Math.abs(Math.sin(fault)) * 7)
      const strata = Math.sin(2 * fault + y * 0.038)
      texture[i] =
        noise * 31 +
        (start[i] - 1.02) * 746 +
        7 * strata +
        quartz * (13 + 8 * noise)
      const slant = x / W + y / H * 0.47
      const band = Math.max(0, 1 - Math.abs(slant - 0.56) * 3.4)
      reflection[i] = band * band * (0.82 + 0.18 * strata)
      glimmer[i] =
        (0.86 + 0.26 * reflection[i] + noise * 0.11 + 0.16 * Math.sin(x * 0.039 + y * 0.027)) / 255
      if (
        !zone[i] &&
        (zone[i - 2] || zone[i + 2] || zone[i - W * 2] || zone[i + W * 2])
      )
        face[i] -= 47
    }
  }

  return function drawStone(revealed) {
    const shine = 0.92 + revealed * 0.25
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
        const slope =
          (right * 420 + down * 462) / (1 + (right * right + down * down) * 32)
        const shadow = Math.max(
          0,
          Math.max(cur[above + x], cur[i - Math.min(x, 4)]) - height,
        )
        const patina = texture[i] * (1 - polished * 0.66)
        const brightness =
          face[i] + patina + slope + 74 * polished - 83 * cut - 75 * shadow
        const warm = Math.max(0, brightness - 86)
        const worn = Math.max(0, 1 - cut * 16)
        const leaf =
          (trim[i] + seal[i] * worn + gold[i] * polished) * glimmer[i]
        const foil = Math.min(1, leaf)
        const honey = leaf * shine
        const veil = reflection[i] * (1 - polished * 0.7)
        pixels[p] =
          (brightness + warm * 0.46 - 32 + polished * 44 + veil * 14) * (1 - foil) +
          289 * honey
        pixels[p + 1] =
          (brightness + warm * 0.17 - 2 + polished * 11 + veil * 32) * (1 - foil) + 191 * honey
        pixels[p + 2] =
          (brightness + 12 - warm * 0.33 - polished * 12 + veil * 26) * (1 - foil) +
          (77 + 49 * reflection[i]) * honey
      }
    }
    context.putImageData(image, 0, 0)
  }
}
