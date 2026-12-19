import { half, index, origin, tile, pitch, offsets } from './field.ts'

const stride = tile + 1
const plane = stride * stride
const cells = plane * stride
const ring = [1, stride, plane, 1, stride]

// Every occupied/empty grid edge is shared by four cells. Give those cells
// one vertex apiece, then join them around the edge (surface nets).
const edges = Array.from({ length: 256 }, (_, mask) => {
  const pairs: number[] = []
  for (let a = 0; a < 8; a++)
    for (let axis = 1; axis <= 4; axis *= 2) {
      const b = a | axis
      if (((mask >> a) & 1) !== ((mask >> b) & 1)) pairs.push(a, b)
    }
  return pairs
})

export class Surface {
  private slots = new Uint16Array(cells)
  readonly ids?: Int32Array
  constructor(weld = false) {
    if (weld) this.ids = new Int32Array(cells)
  }
  private values = new Int16Array(8)
  readonly positions = new Float32Array(cells * 3)
  readonly normals = new Float32Array(cells * 3)
  readonly indices = new Uint16Array(tile ** 3 * 18)
  vertices = 0
  length = 0

  private cell(i: number, x: number, y: number, z: number, mask: number) {
    const d = this.values,
      e = edges[mask]
    let u = 0,
      v = 0,
      w = 0
    for (let j = 0; j < e.length; j += 2) {
      const a = e[j],
        b = e[j + 1]
      const t = d[a] / (d[a] - d[b])
      const axis = b - a
      u += axis === 1 ? t : a & 1
      v += axis === 2 ? t : (a & 2) >> 1
      w += axis === 4 ? t : a >> 2
    }
    const ratio = 2 / e.length
    u *= ratio
    v *= ratio
    w *= ratio
    const n = this.vertices++
    this.slots[i] = n
    if (this.ids) this.ids[n] = index(x, y, z)
    const p = 3 * n
    this.positions[p] = x + u - half
    this.positions[p + 1] = y + v - half
    this.positions[p + 2] = z + w - half
    // Gradient of the trilinear distance field at this vertex.
    const dx =
      ((d[1] - d[0]) * (1 - v) + (d[3] - d[2]) * v) * (1 - w) +
      ((d[5] - d[4]) * (1 - v) + (d[7] - d[6]) * v) * w
    const dy =
      ((d[2] - d[0]) * (1 - u) + (d[3] - d[1]) * u) * (1 - w) +
      ((d[6] - d[4]) * (1 - u) + (d[7] - d[5]) * u) * w
    const dz =
      ((d[4] - d[0]) * (1 - u) + (d[5] - d[1]) * u) * (1 - v) +
      ((d[6] - d[2]) * (1 - u) + (d[7] - d[3]) * u) * v
    const inv = 1 / (Math.sqrt(dx * dx + dy * dy + dz * dz) || 1)
    this.normals[p] = dx * inv
    this.normals[p + 1] = dy * inv
    this.normals[p + 2] = dz * inv
  }

  private quad(i: number, axis: number, inside: number) {
    const a = ring[axis + 1],
      b = ring[axis + 2]
    const hub = this.slots[i],
      across = this.slots[i - a - b]
    const left = this.slots[i - (inside ? a : b)],
      right = this.slots[i - (inside ? b : a)]
    const j = this.length
    this.indices[j] = hub
    this.indices[j + 1] = left
    this.indices[j + 2] = across
    this.indices[j + 3] = across
    this.indices[j + 4] = right
    this.indices[j + 5] = hub
    this.length += 6
  }

  build(data: Int8Array, id: number) {
    const [x0, y0, z0] = origin(id)
    const d = this.values
    this.vertices = this.length = 0
    // Repeat a one-cell apron to share exactly the same edge positions
    // with the neighbours. Only the owning tile emits each quad.
    for (let z = Math.max(0, z0 - 1); z < z0 + tile; z++) {
      for (let y = Math.max(0, y0 - 1); y < y0 + tile; y++) {
        const start = Math.max(0, x0 - 1)
        let pos = index(start, y, z)
        let slot =
          (z - z0 + 1) * plane + (y - y0 + 1) * stride + (start - x0 + 1)
        for (let x = start; x < x0 + tile; x++, pos++, slot++) {
          if (Math.abs(data[pos]) > 2 * pitch) continue
          let mask = 0
          for (let j = 0; j < 8; j++) {
            const value = (d[j] = data[pos + offsets[j]])
            if (value < 0) mask |= 1 << j
          }
          if (mask === 0 || mask === 255) continue
          this.cell(slot, x, y, z, mask)
          if (x < x0 || y < y0 || z < z0) continue
          const inside = mask & 1
          if (((mask >> 1) & 1) !== inside) this.quad(slot, 0, inside)
          if (((mask >> 2) & 1) !== inside) this.quad(slot, 1, inside)
          if (((mask >> 4) & 1) !== inside) this.quad(slot, 2, inside)
        }
      }
    }
    return this
  }
}
