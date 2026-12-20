import { swell } from './siege.mjs'
import { mainTitle, rate } from '../../src/toys/multiverse/director/edit.ts'

const variations = {
  drums: 371336053,
  lake: 3921846005,
  title: 3268781685,
  embers: 1679385143,
}
const ending = [
  [70, 3, [38, 45, 50, 53, 57, 62, 65, 69]],
  [73, 1, [34, 41, 46, 50, 53, 58, 62, 65]],
  [74, 2, [41, 48, 53, 57, 60, 65, 69, 72]],
  [76, 2, [36, 43, 48, 52, 55, 60, 64, 67]],
  [78, 1, [38, 45, 50, 53, 57, 62, 65, 69]],
  [79, 1, [34, 41, 46, 50, 53, 58, 62, 65]],
  [80, 4, [36, 43, 48, 52, 55, 60, 64, 67]],
]
const major = [38, 45, 50, 54, 57, 62, 66, 69]

function choir(o, t, key, gain, len, pan) {
  const base = 440 * 2 ** ((key - 69) / 12)
  for (const voice of [0.99371, 1.0029, 1.00672]) {
    const f = base * voice
    for (let partial = 1; partial <= 15; partial++) {
      const hz = f * partial
      const body = Math.exp(-(((hz - 795) / 218) ** 2))
      const mouth = Math.exp(-(((hz - 1222) / 298) ** 2))
      const head = 0.481 * Math.exp(-(((hz - 2720) / 438) ** 2))
      const level = (body + 0.62 * mouth + head + 0.076) / Math.sqrt(partial)
      o.wave(t, hz, len, 0.051 * gain * level, pan + (voice - 1) * 23, {
        attack: 0.289,
        release: 0.27,
        swell: 0.36,
        send: 0.889,
        decay: 0.38,
        vibrato: 0.004,
        phase: o.random(),
      })
    }
  }
}
function harmony(o, t, len, notes, v = 1) {
  const { note, wave } = o
  const [bass, fifth, root, third, top, six, seven, eight] = notes
  const support = [
    ['bass', bass, 0.91, 0.067],
    ['tuba', bass, 1.132, -0.073],
    ['cello', root, 0.858, 0.32],
    ['trombone', fifth, 0.935, 0.161],
    ['horn', root, 0.714, -0.363],
    ['horn', third, 0.731, -0.18],
    ['horn', top, 0.72, 0.184],
    ['viola', third, 0.736, 0.351],
    ['violin', six, 0.776, -0.544],
    ['violin', seven, 0.681, -0.33],
    ['violin', eight, 0.536, 0.46],
  ]
  for (const [i, [part, k, level, pan]] of support.entries()) {
    const delay = 0.0031 * (i % 6)
    note(part, t + delay, k, len + 0.149 - delay, v * level, pan, {
      attack: 0.037 + 0.008 * (i % 5),
      send: 0.53,
      release: Math.min(0.41, len * 0.198),
      speed: 1 + 0.0021 * Math.sin(i * 3.57),
      rise: 0.17,
    })
  }
  for (const [k, side] of [
    [six, -0.328],
    [seven, 0.321],
  ])
    choir(o, t + 0.017, k, 0.784 * v, len + 0.268, side)
  const hz = 440 * 2 ** ((bass - 69) / 12)
  wave(t, hz * 0.5, len, 0.194 * v, 0, {
    attack: 0.056,
    decay: 0.57,
    send: 0.06,
    release: 0.098,
  })
  wave(t, hz, len, 0.156 * v, -0.12, {
    kind: 'tri',
    attack: 0.081,
    decay: 0.851,
    send: 0.128,
    release: 0.116,
  })
  note('call', t, root, 1.246, v * 0.781, -0.238)
}
function rush(o, t, len, notes, v = 1) {
  const { note, bell } = o
  for (let i = 0; i < 8 * len; i++) {
    const a = t + i * 0.125
    const w = i % 4 === 0 ? 0.73 : i % 2 === 0 ? 0.556 : 0.396
    const k = notes[[2, 4, 5, 7, 6, 5, 4, 3, 2, 4, 6, 7, 5, 7, 6, 4][i % 16]]
    note(i % 2 ? 'flick' : 'short', a, k, 0.251, w * v, i % 2 ? -0.571 : 0.27, {
      send: 0.374,
      edge: 0.813,
    })
    if (i % 2 === 0)
      note('bow', a, notes[[0, 2, 1, 2][(i / 2) % 4]], 0.334, w * v, 0.427, {
        send: 0.363,
      })
    if (i % 4 === 2) note('harp', a + 0.009, k + 12, 0.663, 0.417 * v, 0.593)
    if (i % 2 === 0)
      bell(
        a,
        [2, 5, 7, 3, 6, 5, 7, 4][(i / 2) % 8],
        0.323 * v,
        ((i % 8) - 4) * 0.176,
        0.987,
      )
  }
}
function melody(o) {
  const { note } = o
  const theme = [
    [70, 62, 0.908],
    [71, 69, 0.754],
    [71.75, 72, 0.266],
    [72, 77, 0.96],
    [73, 74, 0.525],
    [73.5, 70, 0.52],
    [74, 69, 0.685],
    [74.75, 67, 0.286],
    [75, 65, 0.481],
    [75.5, 69, 0.56],
    [76, 67, 1.24],
    [77.25, 64, 0.357],
    [77.625, 60, 0.306],
    [78, 62, 0.481],
    [78.5, 65, 0.482],
    [79, 70, 0.682],
    [79.75, 72, 0.227],
    [80, 76, 0.94],
    [81, 79, 0.67],
    [81.75, 76, 0.234],
    [82, 74, 1.918],
  ]
  for (const [t, key, length] of theme) {
    note('trumpet', t, key, length + 0.083, 0.87, -0.191, {
      send: 0.521,
      release: 0.114,
      attack: 0.035,
    })
    note('horn', t + 0.006, key - 12, length + 0.119, 1.034, 0.221, {
      attack: 0.027,
      send: 0.546,
      release: 0.133,
    })
    note(
      'violin',
      t + 0.026,
      key + (key > 76 ? 0 : 12),
      length + 0.137,
      0.658,
      -0.468,
      { attack: 0.094, send: 0.587, release: 0.147 },
    )
  }
}
function pulse(o, t, len, v) {
  for (let i = 0; i < len; i++) {
    const a = t + i
    o.blow(a, v * (i % 2 ? 0.93 : 1.19), 2.792)
    o.hit('timpani', a + 0.004, 0.738 * v, 0.251, 0.783, 1.66)
    o.hit('kettle', a + 0.491, 0.57 * v, -0.332, 0.69, 0.889)
    if (i % 2) {
      o.hit('crack', a, 1.025 * v, 0.106, 0.897, 1.279, { send: 0.566 })
      o.hit('splash', a, 0.557 * v, -0.426, 1.08, 1.517)
    }
    for (const d of [0.25, 0.625, 0.75]) {
      const p = d === 0.625 ? -0.412 : 0.146
      o.hit(
        d === 0.625 ? 'stick' : 'mallet',
        a + d,
        0.316 * v,
        p,
        1 + 0.04 * Math.sin(i * 4 + d),
        0.52,
      )
    }
  }
}
function slam(o, fx, t) {
  const shut = mainTitle.end / rate
  const len = shut - t - 0.006
  o.mark(t, 'D major')
  o.bell(t, 9, 1.987, 0.014, 4.496)
  o.bell(t + 0.004, 2, 0.962, -0.259, 3.413)
  harmony(o, t, len, major, 1.182)
  o.note('trumpet', t, 66, len, 1.318, 0.174, {
    attack: 0.034,
    release: 0.379,
    send: 0.744,
    rise: 0.167,
  })
  o.note('trombone', t, 50, len, 1.279, -0.211, { send: 0.441, attack: 0.021 })
  o.note('horn', t + 0.009, 57, len, 1.011, -0.33)
  o.note('violin', t, 74, len, 1.033, 0.28, { release: 0.554 })
  o.note('violin', t + 0.08, 81, len - 0.119, 0.577, -0.42, {
    release: 0.279,
    attack: 0.371,
  })
  o.blow(t + 0.007, 1.911, len - 0.007)
  o.hit('crash', t, 1.187, -0.11, 0.813, len, {
    send: 0.638,
    attack: 0.021,
    edge: 0.58,
  })
  o.hit('gong', t, 1.012, 0.16, 0.767, len, { send: 0.734 })
  o.hit('bronze', t, 0.634, 0.27, 0.535, len, { attack: 0.016, edge: 0.77 })
  o.hit('kettle', t + 0.024, 0.837, -0.27, 0.751, len)
  o.noiseTake(variations.embers)
  o.choke(shut, 0, 1.841, 0.124)
  fx.embers(shut + 0.019, 89.814, 0.513)
}
function breathe(o, t) {
  o.note('violin', 82.997, 74, 1.281, 0.387, -0.247, {
    attack: 0.401,
    release: 0.883,
    send: 0.77,
    edge: 0.328,
  })
  o.note('horn', 82.969, 62, 1.013, 0.298, 0.204, {
    attack: 0.35,
    release: 0.731,
    send: 0.774,
    edge: 0.312,
  })
  o.mark(t - 0.816, 'inhale')
  o.rustle(t - 0.816, 321, 0.978, 0.231, -0.216, 0.808, {
    to: 1291,
    q: 1.188,
    cut: 0.467,
    send: 0.37,
  })
  o.rustle(t - 0.654, 522, 0.76, 0.199, 0.292, 0.627, {
    to: 1610,
    q: 2.127,
    cut: 0.33,
    send: 0.468,
  })
  o.hit('soft', t - 0.7, 0.222, 0.148, 0.68, 0.76, {
    reverse: true,
    attack: 0.734,
    release: 0.049,
    send: 0.52,
    edge: 0.207,
  })
  o.note('viola', t - 0.554, 57, 0.825, 0.523, 0.139, {
    attack: 0.476,
    release: 0.301,
    edge: 0.301,
    send: 0.536,
  })
  o.note('cello', t - 0.442, 50, 0.814, 0.423, -0.121, {
    attack: 0.414,
    release: 0.37,
    send: 0.511,
    edge: 0.238,
  })
}
export function resolve(o, fx) {
  fx.strike(70)
  for (const [t, seconds, chord] of ending) {
    harmony(o, t, seconds, chord)
    rush(o, t, Math.min(seconds, 82.875 - t), chord)
  }
  melody(o)
  o.noiseTake(variations.drums)
  pulse(o, 70, 13, 1.191)
  o.noiseTake(variations.lake)
  for (let i = 0; i < 9; i++) {
    o.bell(70 + 0.125 * i, i, 0.65, i / 9 - 0.5, 1.479)
    const t = 80.35 + 0.125 * i
    o.bell(t, i, 1.246, (i - 4) * 0.187, 1.984)
    fx.fire(t, 1.053, (i - 4) * 0.192)
  }
  for (let i = 0; i < 8; i++) {
    const t = 72 + i * 0.125
    o.hit(
      i % 2 ? 'click' : 'rim',
      t,
      0.931,
      Math.sin(i * 1.57 - 0.869) * 0.619,
      i % 2 ? 1.382 : 1.107,
      0.256,
    )
    o.rustle(t, 2919, 0.158, 0.641, i % 2 ? 0.363 : -0.43, 0.012)
  }
  o.hit('splash', 73, 0.864, 0.342, 0.793, 2.337)
  fx.wing(74.33, 1.158)
  fx.wing(75.042, 1.032, -1)
  fx.whistle(75.666, 0.711)
  fx.fire(76.207, 1.25, 0.253)
  o.bird(76.5, 1.413)
  fx.glass(77.047, -0.512, 1.531)
  fx.fire(77.524, 1.132, -0.261)
  fx.glass(78.213, 0.178, 1.839)
  fx.boat(79.25)
  o.hit('splash', 80, 1.194, 0.211, 0.821, 2.923)
  swell(o, 80, 84, 1.143)
  const title = mainTitle.hit / rate
  o.release(82.74, 83.69)
  breathe(o, title)
  o.noiseTake(variations.title)
  slam(o, fx, title)
}
