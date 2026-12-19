import * as THREE from 'three'
import { BOATS, HOOK, SLEEPER } from './data'
import { BOW } from './geo'
import {
  a,
  b,
  COUNT,
  col,
  flat,
  G,
  halo,
  hang,
  L,
  lantern,
  p,
  ROSE,
  AMBER,
  type Rig,
  SEG,
  seg,
  SIZE,
  stand,
  TONES,
  TOWED,
  up,
} from './rig'

const RIPPLE = new THREE.Color('#8fd4ff')

const smooth = (x: number) => x * x * (3 - 2 * x)

function drift(k: number, t: number) {
  const boat = BOATS[k]
  const w = boat.speed
  const x = boat.home[0] + boat.roam[0] * Math.sin(w * t + boat.phase)
  const y =
    boat.home[1] + boat.roam[1] * Math.sin(w * 0.73 * t + boat.phase * 1.7)
  const vx = boat.roam[0] * w * Math.cos(w * t + boat.phase)
  const vy = boat.roam[1] * w * 0.73 * Math.cos(w * 0.73 * t + boat.phase * 1.7)
  return [x, y, Math.atan2(-vy, vx)] as const
}

function turned(
  out: THREE.Vector3,
  mx: number,
  my: number,
  mz: number,
  turn: number,
  size: number,
) {
  return out.set(
    (mx * Math.cos(turn) + mz * Math.sin(turn)) * size,
    my * size,
    (-mx * Math.sin(turn) + mz * Math.cos(turn)) * size,
  )
}

function ripple(
  r: Rig,
  k: number,
  x: number,
  y: number,
  t: number,
  dim: number,
) {
  for (let h = 0; h < 2; h++) {
    const u = (t * 0.3 + k * 0.37 + h * 0.5) % 1
    flat(r.rings, k * 2 + h, x, y, 1.2, 50 + 90 * u)
    r.rings.setColorAt(
      k * 2 + h,
      col
        .copy(RIPPLE)
        .multiplyScalar((1 - u) * Math.min(1, u * 4) * 0.14 * (1 - dim * 0.6)),
    )
  }
}

function boatAt(
  r: Rig,
  k: number,
  x: number,
  y: number,
  turn: number,
  t: number,
  dim: number,
) {
  const bob = Math.sin(t * 1.3 + k * 2.1)
  stand(r.boats, k, x, y, SIZE.boat, 0, bob * 2, 0, turn, bob * 0.06)
  turned(a, BOW[0], BOW[1], BOW[2], turn, SIZE.boat)
  hang(
    r,
    L.bow + k,
    up(p, x, y, a.x, a.y - 8 + bob * 2, a.z),
    SIZE.boat * 0.3,
    Math.sin(t * 2 + k) * 0.15,
    TONES[k % TONES.length],
    1,
    dim,
  )
  ripple(r, k, x, y, t, dim)
}

export function fleet(r: Rig, t: number, k: number, dim: number) {
  BOATS.forEach((boat, i) => {
    const [x, y, turn] = drift(i, t)
    boatAt(r, i, x, y, turn, t, dim)
    const u = ((t + boat.phase * 3) / boat.period) % 1
    let reach = 0
    let lean = 0
    if (u < 0.12) reach = lean = 1 - (1 - u / 0.12) ** 3
    else if (u < 0.6) [reach, lean] = [1, 0.15]
    else if (u < 0.85) {
      const v = (u - 0.6) / 0.25
      reach = 1 - 0.7 * v
      lean = -0.5 - 0.4 * Math.sin(v * Math.PI * 5)
    }
    const dx = Math.cos(boat.cast)
    const dy = Math.sin(boat.cast)
    const out = 30 + 55 * reach
    flat(
      r.nets,
      i,
      x + dx * out,
      y + dy * out,
      2,
      u < 0.85 ? SIZE.net * Math.max(0.05, reach) : 0,
      -boat.cast,
    )
    turned(a, -0.05, 0.02, 0, turn, SIZE.boat)
    stand(
      r.folk,
      i,
      x,
      y,
      SIZE.folk,
      a.x,
      a.y + Math.sin(t * 1.3 + i * 2.1) * 2,
      a.z,
      0,
      -0.4 * lean * Math.sign(dx || 1),
    )
    if (!boat.tow) return
    const j = TOWED.indexOf(i)
    const [tx, ty] = drift(i, t - 6)
    const sway = Math.sin(t * 0.7 + i) * 0.08
    const lift = 175 + Math.sin(t * 0.9 + i) * 10
    const tone = TONES[(i + 2) % TONES.length]
    lantern(r, L.tow + j, tx, ty, SIZE.tow * k, lift, sway, tone, 1, dim)
    turned(a, -0.95, 0.25, 0, turn, SIZE.boat)
    seg(r.lines, SEG.tow + j, up(p, x, y, a.x, a.y, a.z), b)
    halo(r, G.tow + j, tx, ty, 300 * k, AMBER, 0.75 * (1 - dim))
  })
}

export function hook(r: Rig, t: number, dim: number) {
  const k = BOATS.length
  const [hx, hy] = HOOK
  const x = hx + Math.sin(t * 0.21) * 25
  boatAt(r, k, x, hy, 0.25, t, dim)
  const u = (t % 16) / 16
  const lift =
    u < 0.15
      ? 175
      : u < 0.55
        ? 175 + 280 * smooth((u - 0.15) / 0.4)
        : u < 0.7
          ? 455
          : u < 0.95
            ? 455 - 280 * smooth((u - 0.7) / 0.25)
            : 175
  const hang = u >= 0.15 && u < 0.95
  const lx = x + 10 + (hang ? Math.sin(t * 1.1) * 18 : 0)
  const bottom = lantern(
    r,
    L.hook,
    lx,
    hy,
    SIZE.hook,
    lift,
    Math.sin(t * 1.1) * 0.06,
    TONES[2],
    1.05,
    dim,
  )
  const swing = hang ? Math.sin(t * 2.6) * 0.28 : 0
  const feet = hang ? lift - 0.7 * SIZE.hook - 55 - 1.15 * SIZE.folk : 4
  const fx = hang ? lx : x + 12
  stand(r.folk, k + 1, fx, hy, SIZE.folk, 0, feet, hang ? 0 : 8, 0, swing)
  seg(
    r.lines,
    SEG.hook,
    bottom,
    up(a, fx, hy, -Math.sin(swing) * 32, feet + 1.1 * SIZE.folk, hang ? 0 : 8),
  )
  const panic = hang ? Math.abs(Math.sin(t * 9)) * 7 : 0
  stand(
    r.folk,
    k,
    x - 28,
    hy,
    SIZE.folk,
    0,
    3 + panic,
    -4,
    0,
    hang ? Math.sin(t * 9) * 0.15 : 0,
  )
  halo(r, G.hook, lx, hy, 340, ROSE, 0.8 * (1 - dim))
}

export function sleeper(r: Rig, t: number, dim: number) {
  const k = BOATS.length + 1
  const x = SLEEPER[0] + Math.sin(t * 0.04) * 60
  const y = SLEEPER[1] + Math.sin(t * 0.031) * 35
  boatAt(r, k, x, y, 2.9 + Math.sin(t * 0.05) * 0.3, t, dim)
  stand(
    r.folk,
    BOATS.length + 2,
    x + 14,
    y,
    SIZE.folk,
    0,
    10 + Math.sin(t * 0.8) * 1.5,
    0,
    0,
    1.45,
  )
  for (let j = 0; j < COUNT.zeds; j++) {
    const u = (t / 3.6 + j / COUNT.zeds) % 1
    const size = (10 + 16 * u) * (u > 0.8 ? (1 - u) / 0.2 : 1)
    stand(
      r.zeds,
      j,
      x,
      y,
      size,
      -10 + 40 * u + Math.sin(u * 7) * 8,
      40 + 80 * u,
      0,
      0,
      0.25,
    )
  }
}

export function swimmer(r: Rig, t: number, dim: number) {
  const x = 120 + Math.sin(t * 0.09) * 130
  const y = 60 + Math.sin(t * 0.07 + 1) * 70
  const bob = Math.sin(t * 1.7) * 3
  stand(
    r.folk,
    BOATS.length + 5,
    x,
    y,
    SIZE.folk,
    0,
    bob,
    0,
    0,
    0.55 + Math.sin(t * 0.9) * 0.1,
  )
  hang(
    r,
    L.swim,
    up(p, x, y, 24, 16 + bob * 1.4, 6),
    40,
    Math.sin(t * 1.3) * 0.2,
    TONES[4],
    1,
    dim,
  )
  ripple(r, BOATS.length + 2, x, y, t, dim)
}
