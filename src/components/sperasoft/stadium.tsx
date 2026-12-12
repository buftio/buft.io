import { memo } from 'react'
import { Instanced, type Item } from '../marketdata/models/clay'

const stands: Item[] = []
const trees: Item[] = []
const lamps: Item[] = []
function beam(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  depth: number,
  color: string,
) {
  stands.push({ position: [x - 50, 135 - y, z], scale: [w, h, depth], color })
}
for (const side of [-1, 1]) {
  const cx = side < 0 ? 12.7 : 95.5
  const width = side < 0 ? 10 : 6
  beam(cx, 221, -3, width, 51, 2, '#243c4c')
  for (let row = 0; row < 11; row++) {
    beam(cx, 196 + row * 4.9, -1.9, width, 0.45, 0.4, '#617980')
  }
  for (const y of [189, 251]) {
    const x = side < 0 ? 8 : 94
    beam(x, y, -3, 8, 4.2, 1.5, '#273748')
    beam(x, y + 2.6, -3, 1.5, 4, 1, '#344253')
    for (let n = 0; n < 8; n++) {
      lamps.push({
        position: [
          x - 50 + ((n % 4) - 1.5) * 1.75,
          135 - y + (n < 4 ? 0.85 : -0.85),
          -1.85,
        ],
        scale: [1.33, 1.33, 0.65],
        color: '#fff2a6',
      })
    }
  }
  for (let i = 0; i < 15; i++) {
    beam(
      side < 0 ? 18.65 : 81.35,
      193.5 + i * 4,
      -2,
      0.65,
      3.7,
      1.4,
      i % 2 ? '#ffe7bf' : side < 0 ? '#297fa6' : '#dc5944',
    )
    const x = side < 0 ? 2 + Math.cos(i * 4) * 1.3 : 84 + Math.cos(i * 4) * 0.63
    trees.push({
      position: [x - 50, 135 - 195 - i * 3.6, -5.5],
      scale: [4.3, 5, 2.2],
      color: i % 2 ? '#457559' : '#2f5a52',
    })
  }
  for (let i = 0; i < 5; i++) {
    const x = 50 + side * (11 + i * 5.4)
    beam(
      x,
      187,
      -2,
      5.15,
      3,
      1,
      i % 2 ? '#ffb03e' : side < 0 ? '#297fa6' : '#dc5944',
    )
    beam(
      x,
      255,
      -2,
      5.15,
      2.4,
      1,
      i % 2 ? '#ead596' : side < 0 ? '#297fa6' : '#dc5944',
    )
  }
}
for (const [x, s] of [
  [1, 1],
  [4, 0.72],
  [17, 0.68],
  [41, 0.8],
  [64, 1.2],
  [70, 0.9],
  [99, 0.93],
]) {
  const y = 61 - 3 * s
  beam(x, y, -6, 0.7 * s, 6 * s, 0.8, '#694634')
  for (let n = 0; n < 3; n++) {
    trees.push({
      position: [x - 50, 135 - y + (3 + n * 1.8) * s, -5],
      scale: [(6 - n) * s, 5 * s, 2 * s],
      color: ['#21414b', '#28535a', '#48736b'][n],
    })
  }
}

export const Stadium = memo(function Stadium() {
  return (
    <>
      <Instanced shape="slab" items={stands} />
      <Instanced shape="cone" items={trees} />
      <Instanced shape="sphere" items={lamps} />
    </>
  )
})
