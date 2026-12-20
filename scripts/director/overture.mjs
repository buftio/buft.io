import { notes, wrongRatio } from '../../src/toys/multiverse/sound.ts'

function lonely(o, fx) {
  const { note, hit, wave, rustle, bell, choke, blow, drone } = o
  fx.embers(0.017, 2.501, 0.839, -0.216)
  drone(0, 38, 3.853, 0.73)
  wave(0, 73.416, 2.275, 0.132, 0.061, {
    attack: 0.009,
    decay: 1.966,
    send: 0.22,
  })
  wave(0.053, 146.83, 2.82, 0.064, -0.416, { attack: 0.17, decay: 2.891 })
  note('murmur', 0.191, 50, 2.193, 0.41, -0.39, {
    attack: 0.544,
    rise: 0.73,
    send: 0.744,
  })
  rustle(0.116, 246, 3.55, 0.583, 0.29, 1.615, { send: 0.42, to: 476 })
  hit('hiss', 1.398, 0.297, 0.44, 0.884, 1.219, {
    reverse: true,
    attack: 0.927,
  })
  fx.breath(1.814, 0.679, 0.513)
  blow(2.5, 0.891, 1.446)
  bell(2.5, 1, 0.928, 0.162, 2.301)
  fx.splash(3.05)
  note('cello', 3.041, 45, 0.876, 0.629, 0.364, { attack: 0.08, send: 0.686 })
  rustle(3.146, 143, 0.861, 0.879, -0.419, 0.243, { to: 301, send: 0.58 })
  choke(4.99, 2, 1.06, 0.273)
  rustle(5.539, 873, 1.271, 0.119, 0.333, 0.327, { to: 1451 })
  wave(5.451, 73.414, 2.62, 0.075, -0.03, {
    attack: 0.395,
    release: 0.299,
    decay: 0.808,
  })
  note('harp', 6, 50, 1.851, 0.531, -0.231, { send: 0.49 })
  note('murmur', 6.119, 38, 1.899, 0.485, 0.32, { attack: 0.367, rise: 0.55 })
  choke(6.867, 5, 1.128, -0.598)
  choke(7.517, 3, 1.267, 0.591)
  drone(7.807, 38, 3.749, 1.08, true)
  note('cello', 7.922, 50, 3.672, 0.855, -0.31, {
    rise: 0.459,
    attack: 0.352,
    release: 0.203,
  })
  note('viola', 8.036, 50, 3.551, 0.691, 0.413, {
    speed: wrongRatio,
    attack: 0.467,
    rise: 0.656,
  })
  note('bass', 8, 38, 3.58, 0.828, 0, { send: 0.286, attack: 0.263 })
  note('shake', 9.009, 57, 2.589, 0.542, 0.331, { attack: 1.362, rise: 0.871 })
  rustle(8.054, 194, 2.192, 0.613, -0.395, 0.28, { to: 467 })
  fx.glass(8.354, -0.136, 0.85)
  fx.wing(10.356, 0.884)
  hit('rim', 11.6, 0.32, 0.176, 1.17, 0.116, { send: 0 })
  rustle(11.6, 878, 0.132, 0.918, 0.214, 0.008, { send: 0, to: 119 })
}
const light = [
  [14, 0],
  [14.25, 1],
  [20, 2],
  [24.5, 3],
  [28, 4],
  [35, 5],
  [38, 6],
  [45, 7],
  [48.5, 8],
]
function procession(o) {
  const { note, hit, mark, bell, blow } = o
  for (const [t, k] of light) {
    mark(t, 'world', k + 1)
    bell(t, k, k === 0 ? 1.449 : 1.012, ((k % 3) - 1) * 0.316, 2.673)
  }
  const line = [0, 1, 0, 2, 1, 3, 2, 1, 0, 4, 3, 5, 2, 1, 4, 6]
  const low = [38, 50, 45, 50, 38, 45, 50, 45, 38, 50, 45, 57, 38, 50, 45, 50]
  for (let j = 0; j < 184; j++) {
    const t = 14 + j * 0.25
    if (
      (t >= 23 && t < 24.5) ||
      (t >= 34 && t < 35) ||
      (t >= 41 && t < 41.5) ||
      (t >= 44 && t < 45) ||
      (t >= 50 && t < 50.5)
    )
      continue
    const k = light.filter(([at]) => at <= t).length
    const a = low[j % low.length]
    const level = j % 8 === 0 ? 1 : j % 4 === 0 ? 0.834 : j % 2 ? 0.39 : 0.616
    const early = t < 28
    const build = t >= 45
    const lineIndex = (j + Math.floor(j / 16) * 2) % 16
    const key = line[lineIndex] % k
    const side = -0.619 + (1.237 * ((j * 7) % 13)) / 12
    if (j % 2 === 0 || !early) {
      note('pluck', t, a, 0.481, level * (early ? 0.773 : 0.606), -0.147, {
        speed: 1 + 0.003 * Math.sin(j),
        send: 0.386,
      })
    }
    if (j % 4 !== 0 || t >= 20) {
      bell(
        t,
        key,
        level * (early ? 0.669 : build ? 0.373 : 0.487),
        side,
        early ? 1.76 : 1.249,
      )
    }
    if (j % 4 === 1 && t >= 18)
      note(
        'harp',
        t,
        [62, 69, 64, 62][Math.floor(j / 4) % 4],
        0.93,
        0.358,
        0.513,
        { send: 0.54 },
      )
    if (t >= 20) {
      const emphasis = (t >= 21 && t < 23) || t >= 37
      note('bow', t, a, 0.386, level * (emphasis ? 1.041 : 0.731), -0.314, {
        send: 0.312,
      })
      if (t >= 25 && j % 2 === 0)
        note('short', t, a + 12, 0.289, level * 0.681, 0.356, { send: 0.482 })
      if (emphasis) {
        const inner = [62, 69, 64, 69, 62, 72, 67, 64][j % 8]
        note('flick', t + 0.125, inner, 0.206, level * 0.568, -0.59, {
          send: 0.376,
        })
      }
    }
    if (build) {
      const voices = [62, 64, 67, 69, 72, 74, 76]
      const f = voices[(j * 2 + Math.floor(j / 8)) % voices.length]
      note('flick', t, f, 0.322, 0.401 * level + 0.17, -0.419)
      if (t >= 54) {
        bell(t + 0.125, (key + 4) % k, 0.349, side * 0.862, 1.29)
        note('short', t + 0.125, f - 12, 0.228, 0.471, 0.284)
      }
    }
    if (j % 2 && t >= 45)
      hit('stick', t, 0.199 + 0.134 * level, -0.212, 0.893, 0.215)
  }
  for (const start of [
    14, 16, 20, 24.5, 26.5, 28, 30, 32, 35, 38, 41.5, 45, 47, 49, 50.5, 52, 54,
    55, 56.5, 58.5,
  ]) {
    const level = start === 14 ? 0.668 : start >= 45 ? 1.105 : 0.846
    blow(start, level, start === 20 ? 2.754 : 2.169)
  }
  for (const t of [
    18, 21.5, 25.5, 29, 29.75, 31.5, 32.75, 35.5, 37, 39.5, 42.5, 43.5,
  ]) {
    hit('mallet', t, 0.524, t % 2 ? -0.16 : 0.28, 0.884, 1.061)
  }
  for (let j = 0; j < 60; j++) {
    const t = 45 + j * 0.25
    if (t === 50 || t === 50.25 || j % 8 === 0) continue
    const pan = j % 2 ? 0.345 : -0.226
    hit(
      j % 3 ? 'mallet' : 'deep',
      t,
      j % 2 ? 0.259 : j % 4 ? 0.382 : 0.643,
      pan,
      j % 3 === 1 ? 1.264 : 1.02,
      0.718,
      { send: 0.348 },
    )
    if (j % 4 === 0) hit('timpani', t, 0.446, 0.16, 0.815, 0.977)
    if (j > 49)
      hit('stick', t + 0.125, 0.227 + 0.029 * (j - 49), -0.32, 0.944, 0.351)
  }
}
function strings(o) {
  const { note, hit, drone, wave } = o
  const phrases = [
    [14, 4, 0.52],
    [18, 4.98, 0.743],
    [24.5, 3.49, 0.692],
    [28, 3.5, 0.806],
    [31.5, 2.5, 0.86],
    [35, 2.99, 0.713],
    [38, 2.95, 0.874],
    [41.5, 2.5, 0.792],
    [45, 4.96, 0.98],
    [50.5, 4.5, 1.034],
    [55, 5, 1.117],
  ]
  for (const [start, length, level] of phrases) {
    drone(start, 38, length, level)
    note('bass', start, 38, length, level * 0.86, 0, {
      attack: 0.071,
      release: 0.18,
      edge: 0.721,
    })
    note('murmur', start + 0.06, 50, length - 0.073, level * 0.719, 0.34, {
      attack: 0.16,
      send: 0.501,
    })
    if (start >= 18)
      note('cello', start, 45, length, level * 0.691, -0.27, {
        attack: 0.24,
        release: 0.16,
        rise: 0.41,
      })
    if (start >= 31.5)
      note('viola', start + 0.039, 62, length - 0.071, level * 0.53, 0.264, {
        attack: 0.204,
        send: 0.439,
      })
    if (start >= 45) {
      wave(start, 110, length, 0.057 * level, 0.171, {
        kind: 'saw',
        attack: 0.202,
        decay: 0.421,
        release: 0.22,
      })
      note('tuba', start, 38, length, level * 0.585, 0.101, {
        attack: 0.14,
        rise: 0.21,
      })
      note('shake', start, 57, length, level * 0.557, -0.323, { attack: 0.316 })
    }
  }
  for (const [t, k, len] of [
    [16, 62, 1.804],
    [18, 57, 1.934],
    [20, 62, 1.427],
    [21.5, 69, 1.49],
    [26.5, 62, 1.487],
    [29, 62, 1.442],
    [31.5, 69, 2.427],
    [35, 62, 1.392],
    [36.5, 64, 1.329],
    [38, 67, 1.414],
    [39.5, 69, 1.433],
    [42, 62, 1.976],
  ]) {
    note('violin', t, k, len, 0.396, -0.472, {
      attack: 0.251,
      rise: 0.277,
      send: 0.514,
    })
  }
  for (const [t, g] of [
    [20, 0.598],
    [21.5, 0.812],
    [28, 0.721],
    [31.5, 0.868],
    [38, 0.713],
    [43, 0.783],
    [45, 0.917],
    [47, 0.824],
    [49, 0.924],
    [52, 0.939],
    [54, 1.15],
    [55, 1.126],
    [58.5, 1.017],
  ]) {
    note('call', t, 50, 1.268, 0.683 * g, 0.226, { send: 0.552 })
    if (t >= 43)
      note('call', t + 0.012, 57, 0.927, 0.581 * g, -0.143, { send: 0.412 })
    hit('soft', t, 0.446 * g, -0.482, 1.072, 2.17)
  }
  for (const [t, k, len, level] of [
    [21, 62, 2, 0.673],
    [30.5, 64, 1.986, 0.528],
    [37, 69, 1.013, 0.544],
    [43, 72, 0.988, 0.843],
    [45, 74, 2, 0.613],
    [47, 69, 2.936, 0.631],
    [50.5, 62, 1.486, 0.677],
    [52, 64, 2.51, 0.687],
    [54.5, 69, 1.496, 0.833],
  ]) {
    note('tremolo', t, k, len, level, -0.457, { rise: 0.973, attack: 0.22 })
  }
}
export function climb(o, fx) {
  lonely(o, fx)
  procession(o)
  strings(o)
  for (let i = 0; i < notes.length - 1; i++) {
    o.bell(48.5 + i * 0.0124, i, 0.474, (i / 8 - 0.5) * 1.4, 3.417)
  }
}
