import * as THREE from 'three'
import { dice, Sculpt, type V, tau, halo } from '../sculpt'
import { pagoda } from './shrine'

export const waterLevel = -1.946

export function shoreline(root: THREE.Scene, glow: THREE.Texture) {
  const land = new Sculpt(),
    foliage = new Sculpt(),
    lamps = new Sculpt()
  const next = dice(19611)
  const bank = document.createElement('canvas')
  bank.width = bank.height = 768
  const ctx = bank.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, 768, 768)
  ctx.translate(384, 384)
  ctx.scale(32, -32)
  function contact(x: number, z: number, r: number, weight: number) {
    const g = ctx.createRadialGradient(x, z, r * 0.59, x, z, r * 1.38)
    g.addColorStop(0, 'rgba(255,0,0,' + weight + ')')
    g.addColorStop(0.33, 'rgba(255,0,0,' + 0.59 * weight + ')')
    g.addColorStop(1, 'rgba(255,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 1.47 * r, z - 1.47 * r, r * 2.94, r * 2.94)
    for (let j = 0; j < 3; j++) {
      ctx.lineWidth = 0.044 - j * 0.007
      ctx.strokeStyle = 'rgba(22,202,198,' + (0.29 - j * 0.081) * weight + ')'
      const a = next() * tau
      ctx.beginPath()
      ctx.arc(x, z, r * (0.93 + j * 0.144) + j * 0.076, a, a + tau * 0.78)
      ctx.stroke()
    }
  }
  contact(0, 0.15, 3.34, 1)
  for (const side of [1, -1])
    for (let i = 0; i < 4; i++)
      contact(side * 2.25, i * 1.48 - 2.06, 1.32, 0.73)
  const tones = ['#3c3344', '#28223e', '#544052', '#44354b']
  const moss = ['#4a4c37', '#5f5438', '#674538', '#384039']
  function reeds(x: number, y: number, z: number, r: number) {
    for (let j = 0; j < 24; j++) {
      const a = next() * tau,
        t = next() * 0.51 * r
      const u = x + Math.cos(a) * t,
        v = z + Math.sin(a) * t
      const b: V = [u + 0.026, y, v]
      const tip: V = [
        u + next() * 0.23 - 0.05,
        y + 0.14 + next() * 0.38,
        v - 0.09,
      ]
      foliage.face([u - 0.026, b[1], v], b, tip, j % 2 ? '#c07038' : '#927148')
      if (j % 5 === 0)
        foliage.stick(
          '#f7ba67',
          tip,
          [tip[0] + 0.04, tip[1] + 0.112, tip[2] - 0.024],
          0.02,
          0.5,
          4,
        )
    }
  }
  function pad(x: number, z: number, r: number) {
    const a = next() * tau
    const y = waterLevel + 0.031 + next() * 0.025
    for (let i = 0; i < 11; i++) {
      const p = (k: number): V => [
        x + r * Math.cos(a + (k * tau) / 12),
        y + 0.019 * next(),
        z + r * Math.sin(a + (k * tau) / 12),
      ]
      foliage.face(
        [x, y, z],
        p(i + 1),
        p(i),
        i % 3 ? '#345140' : '#3b5c50',
        1 - 0.18 * next(),
      )
      if (i % 2 === 0)
        foliage.stick('#797e4b', [x, y + 0.008, z], p(i), 0.004, 0.4, 4)
    }
    contact(x, z, r, 0.65)
  }
  function rock(x: number, z: number, r: number, elevation: number) {
    const y = waterLevel + elevation
    land.rock(
      tones[Math.floor(next() * 4)],
      [x, y - r * 0.49, z],
      [r, r * 0.633, 0.86 * r],
      [0.14, next() * tau, 0.09],
      1,
    )
    contact(x, z, r, 0.96)
    for (let i = 0; i < 6; i++) {
      const a = next() * tau
      const rx = Math.cos(a) * 0.45 * r,
        rz = Math.sin(a) * 0.45 * r
      const s = (0.083 + next() * 0.19) * r
      land.rock(
        moss[i % 4],
        [x + rx, y + 0.031, z + rz],
        [s, 0.241 * s, s * 0.88],
        [rx * 0.04, a, rz * 0.077],
        0,
      )
    }
    reeds(x + 0.086, y + 0.021, z - 0.125, r * 0.73)
  }
  for (const [x, z, r] of [
    [-7.28, -6.97, 1.39],
    [7.09, -4.92, 1.57],
    [-7.38, 1.73, 1.19],
    [6.43, 3.51, 1.49],
    [3.44, -10.6, 1.43],
    [-4.78, -12.61, 0.81],
  ]) {
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10 + next() * 0.25,
        t = r * (0.71 + next() * 0.75)
      rock(
        x + Math.cos(a) * t,
        z + Math.sin(a) * t * 0.71,
        r * (0.23 + next() * 0.48),
        next() * 0.39,
      )
    }
    const h = r * (0.3 + next() * 0.23)
    rock(x, z, r, h)
    pagoda(land, lamps, x, waterLevel + h + 0.063, z, 1.51)
    halo(root, glow, [x, waterLevel + h + 1.14, z + 0.17], '#ff7e24', 3, 0.77)
  }
  for (const [x, z] of [
    [-1.21, -8.27],
    [-5.3, -2.1],
    [-4.45, 3.01],
    [4.91, -0.23],
    [1.5, 4.47],
    [-2.27, 4.62],
    [4.75, -7.34],
    [-0.38, 6.22],
    [0.56, -13.14],
  ]) {
    for (let j = 0; j < 7; j++) {
      const a = next() * tau,
        dist = next() * 0.97
      pad(x + dist * Math.cos(a), z + dist * Math.sin(a), 0.105 + 0.24 * next())
    }
    for (let j = 0; j < 4; j++) {
      const dx = next() * 0.33,
        dz = next() * 0.41
      foliage.rock(
        '#e89439',
        [x - dx, waterLevel + 0.068, z + dz],
        [0.09, 0.024, 0.052],
        [0, next() * 3, 0],
      )
    }
  }
  land.mesh(root).castShadow = false
  foliage.mesh(root).castShadow = false
  lamps.mesh(root, 'light')
  const map = new THREE.CanvasTexture(bank)
  return map
}
