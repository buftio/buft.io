import * as THREE from 'three'
import { BOATS, CELLS, MOORED, RAFT, SEAM, SHACK, WISH_TO } from './data'
import {
  a,
  AMBER,
  b,
  COUNT,
  e,
  G,
  halo,
  hang,
  hash,
  L,
  lantern,
  m,
  NONE,
  p,
  q,
  ROSE,
  type Rig,
  sc,
  SEG,
  seg,
  SIZE,
  SPANS,
  stand,
  STRING,
  TONES,
  up,
} from './rig'

const NOTES = ['#7dffe6', '#ff4fa3', '#ffd36b', '#ffffff'].map(
  (h) => new THREE.Color(h),
)

const LIT = CELLS.map(([x, y]) =>
  MOORED.some(([mx, my]) => mx === x && my === y),
)
const GRANNY = new THREE.Vector3()

export function moored(r: Rig, t: number, k: number, dim: number) {
  MOORED.forEach(([x, y], i) => {
    const ph = i * 1.7
    const lift = 220 + (i % 3) * 30 + Math.sin(t * 0.6 + ph) * 14
    const roll = Math.sin(t * 0.45 + ph * 1.3) * 0.07
    const glow =
      0.86 +
      0.14 * Math.sin(t * (2.1 + (i % 5) * 0.37) + ph) * Math.sin(t * 0.73 + i)
    const big = i === 0
    const size = SIZE.lantern * k * (big ? 2.3 : 0.85 + 0.3 * hash(i))
    lantern(
      r,
      i,
      x,
      y,
      size,
      big ? lift + 260 : lift,
      big ? roll * 0.4 : roll,
      TONES[i % TONES.length],
      glow,
      dim,
    )
    seg(r.lines, i, up(a, x, y), b)
    if (big) GRANNY.copy(b)
  })
  CELLS.forEach(([x, y, rad], i) => {
    const f = 0.8 + 0.2 * Math.sin(t * (1.3 + hash(i + 9)) + i * 2.3)
    const lit = LIT[i]
    halo(
      r,
      i,
      x,
      y,
      rad * (i === 0 ? 7 : lit ? 4.6 : 2.8) * (0.6 + 0.4 * k),
      hash(i + 3) > 0.8 ? ROSE : AMBER,
      (lit ? 0.6 : 0.28) * f * (1 - dim * 0.9),
    )
  })
}

export function shore(r: Rig, t: number, k: number, dim: number) {
  const [sx, sy] = SHACK
  const h = SIZE.shack
  const u = (t % 44) / 44
  stand(
    r.folk,
    BOATS.length + 3,
    sx - 3.3 * h,
    sy,
    SIZE.folk,
    0,
    0.32 * h,
    0.2 * h,
    0,
    u < 0.3 ? Math.sin(t * 6) * 0.3 : Math.sin(t) * 0.05,
  )
  stand(
    r.folk,
    BOATS.length + 4,
    sx + 0.75 * h,
    sy,
    SIZE.folk,
    0,
    0.36 * h + Math.abs(Math.sin(t * 1.7)) * 4,
    0.45 * h,
    0,
    0,
  )
  const x0 = sx - 3.4 * h
  const x = x0 + (WISH_TO[0] - x0) * u
  const y = sy + (WISH_TO[1] - sy) * u
  const show = Math.min(1, u / 0.05) * (u > 0.85 ? (1 - u) / 0.15 : 1)
  const size = 90 * k * (1 - 0.35 * u) * show
  lantern(
    r,
    L.wish,
    x,
    y,
    size,
    70 + 620 * u ** 0.8,
    Math.sin(t * 0.8) * 0.1,
    TONES[3],
    1.1,
    dim,
  )
  halo(r, G.wish, x, y, 380 * show * k, AMBER, 0.7 * show)
}

export function seam(r: Rig, t: number, dim: number) {
  SEAM.forEach(([x, y], i) => stand(r.posts, i, x, y, SIZE.post))
  for (let j = 0; j < SPANS; j++) {
    const [x0, y0] = SEAM[j]
    const [x1, y1] = SEAM[j + 1]
    const top = SIZE.post * 1.02
    const droop = 0.1 * Math.hypot(x1 - x0, y1 - y0) + 10
    const point = (out: THREE.Vector3, s: number) => {
      up(out, x0 + (x1 - x0) * s, y0 + (y1 - y0) * s, 0, top, 0)
      out.y -= droop * 4 * s * (1 - s)
      return out
    }
    for (let s = 0; s < STRING; s++)
      seg(
        r.lines,
        SEG.seam + j * STRING + s,
        point(a, s / STRING),
        point(b, (s + 1) / STRING),
      )
    for (let h = 0; h < 2; h++) {
      const i = L.seam + j * 2 + h
      point(p, (h + 1) / 3).y -= 20
      hang(
        r,
        i,
        p,
        SIZE.mini,
        Math.sin(t * 1.4 + i) * 0.12,
        TONES[(i * 7) % TONES.length],
        0.9 + 0.1 * Math.sin(t * 3 + i),
        dim,
      )
    }
    halo(
      r,
      G.seam + j,
      (x0 + x1) / 2,
      (y0 + y1) / 2,
      420,
      ROSE,
      0.45 * (1 - dim),
    )
  }
}

const CORNERS: [number, number][] = [
  [-1.25, -0.85],
  [1.25, -0.85],
  [1.25, 0.85],
  [-1.25, 0.85],
]

export function raft(r: Rig, t: number, dim: number) {
  const [rx, ry] = RAFT
  const rs = SIZE.raft
  CORNERS.forEach(([cx, cz], j) => {
    hang(
      r,
      L.raft + j,
      up(p, rx, ry, cx * rs, 1.18 * rs, cz * rs),
      SIZE.mini,
      Math.sin(t * 1.7 + j) * 0.1,
      TONES[j + 1],
      1,
      dim,
    )
    const [nx, nz] = CORNERS[(j + 1) % 4]
    for (let s = 0; s < 4; s++) {
      const s0 = s / 4
      const s1 = (s + 1) / 4
      const sag = (v: number) => 1.3 - 0.14 * 4 * v * (1 - v)
      up(
        a,
        rx,
        ry,
        (cx + (nx - cx) * s0) * rs,
        sag(s0) * rs,
        (cz + (nz - cz) * s0) * rs,
      )
      up(
        b,
        rx,
        ry,
        (cx + (nx - cx) * s1) * rs,
        sag(s1) * rs,
        (cz + (nz - cz) * s1) * rs,
      )
      seg(r.lines, SEG.raft + j * 4 + s, a, b)
    }
  })
  halo(r, G.raft, rx, ry, 620, ROSE, 0.55 * (1 - dim))
  CORNERS.slice(0, 2).forEach(([cx, cz], j) =>
    seg(
      r.lines,
      SEG.granny + j,
      GRANNY,
      up(a, rx, ry, cx * rs, 1.3 * rs, cz * rs),
    ),
  )
  seg(
    r.lines,
    SEG.granny + 2,
    GRANNY,
    up(a, MOORED[20][0], MOORED[20][1], 0, 40, 0),
  )
}

const SEATS: [number, number, number][] = [
  [0.55, 0.06, -0.3],
  [-0.35, 0.06, -0.5],
  [0, 0.06, 0.2],
  [-0.85, 0.06, 0.45],
  [0.9, 0.06, 0.5],
]

export function band(r: Rig, t: number, play: number) {
  const f = 0.34
  const moves = [
    [Math.abs(Math.sin(t * 2.2)) * 0.02, Math.sin(t * 2.2) * 0.12, 0],
    [Math.abs(Math.sin(t * 6.3)) * 0.06, 0, 0],
    [0, Math.sin(t * 1.6) * 0.1, 0],
    [
      Math.abs(Math.sin(t * 4.2)) * 0.16,
      Math.sin(t * 4.2) * 0.1,
      Math.sin(t * 1.3) * 1.1,
    ],
    [
      Math.abs(Math.cos(t * 4.2)) * 0.16,
      -Math.sin(t * 4.2) * 0.1,
      -Math.sin(t * 1.1) * 1.1,
    ],
  ]
  SEATS.forEach(([x, y, z], i) => {
    const [hop, roll, turn] = moves[i]
    q.setFromEuler(e.set(0, turn * play, roll * play))
    r.band.setMatrixAt(
      i,
      m.compose(p.set(x, y + hop * play, z), q, sc.setScalar(f)),
    )
  })
  r.squeeze.scale.set(
    0.33 * (0.85 + 0.3 * Math.sin(t * 3.2) * play),
    0.33,
    0.33,
  )
  for (let j = 0; j < COUNT.notes; j++) {
    const u = (t * 0.3 + j / COUNT.notes) % 1
    const [x, , z] = SEATS[j % 3]
    const size = 0.3 * Math.sin(u * Math.PI) ** 0.6 * play
    p.set(x + 0.5 * u + Math.sin(u * 9 + j) * 0.18, 0.6 + 1.9 * u, z + 0.1)
    r.notes.setMatrixAt(j, m.compose(p, NONE, sc.setScalar(size)))
    r.notes.setColorAt(j, NOTES[j % NOTES.length])
  }
}
