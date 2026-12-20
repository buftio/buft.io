import {
  bellPartials,
  notes,
  rustleFilter,
  trill,
  wrongRatio,
} from '../../src/toys/multiverse/sound.ts'
import { duration, rate } from '../../src/toys/multiverse/director/edit.ts'
import { hz, samples, orchestraPit } from './players.mjs'
import { surround, fadeToBlack } from './room.mjs'

const tau = Math.PI * 2
const clamp = (n) => Math.max(0, Math.min(1, n))
const pitch = (k) => 440 * 2 ** ((k - 69) / 12)
export const gaps = {
  main: [[64, 66]],
  x: [[14, 14.5]],
}

export function score(root, edit) {
  const frames = duration[edit]
  const length = frames / rate
  const dry = new Float32Array(2 * samples(length)),
    wet = new Float32Array(dry.length)
  const stops = (
    edit === 'main' ? [64, 70, 84, 88, 90] : [14, 14.5, 15.5, 17.5, 18]
  ).map(samples)
  const pair = [0, 0],
    sheet = []
  let seed = 4199
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function mark(time, event, part = '') {
    sheet.push({
      at: time,
      sample: samples(time),
      frame: Math.floor(time * rate),
      event,
      part,
    })
  }
  function render(time, n, pan, send, play) {
    const afterGap = gaps[edit].some(
      ([, end]) => time >= end && time < end + 0.012,
    )
    const start = samples(time) + (afterGap ? 384 : 0)
    const limit = stops.find((v) => v > start) ?? dry.length / 2
    n = Math.min(n, limit - start)
    const left = Math.sqrt(1 - pan),
      right = Math.sqrt(1 + pan)
    for (let i = 0; i < n && i + start < dry.length / 2; i++) {
      const j = (start + i) * 2
      play(i, pair)
      if (j < 0) continue
      const a = pair[0] * left,
        b = pair[1] * right
      dry[j] += a
      dry[j + 1] += b
      wet[j] += a * send
      wet[j + 1] += b * send
    }
  }
  let take = orchestraPit(root, render)
  function finale() {
    const main = edit === 'main'
    seed = main ? 489625663 : 4269795364
    const alternates = main
      ? [
          'bow50',
          'bow57',
          'flick69',
          'short48',
          'short62',
          'pluck57',
          'flick76',
          'call50',
        ]
      : ['call50', 'short62', 'bow36', 'bow43']
    take = orchestraPit(root, render, alternates)
  }
  const drop = edit === 'main' ? 70 : 14.5
  const title = edit === 'main' ? 84 : 15.5
  function note(part, time, key, seconds, gain, pan = 0, options) {
    if (time < drop && key % 12 === 5)
      throw Error('Premature F in ' + part + ' at ' + time)
    mark(time, part, key)
    take(part, time, key, seconds, gain, pan, options)
  }
  function hit(
    part,
    time,
    gain,
    pan = 0,
    speed = 1,
    seconds = 7,
    options = {},
  ) {
    mark(time, part)
    take(part, time, 0, seconds, gain, pan, {
      attack: 0.00064,
      release: 0.028,
      send: 0.43,
      speed,
      ...options,
    })
  }
  function wave(time, f, seconds, gain, pan = 0, options = {}) {
    const {
      attack = 0.003,
      decay = 5.12,
      release = 0.054,
      send = 0.275,
      to = f,
      slide = seconds,
      kind = 'sin',
      swell = 0,
      vibrato = 0,
      phase = 0,
    } = options
    const n = samples(seconds),
      b = Math.max(1, attack * hz),
      e = Math.max(1, release * hz)
    let x = phase
    const fall = Math.exp(-decay / n)
    let value = 1
    render(time, n, pan, send, (i, p) => {
      const k = i / hz
      const r = clamp(k / slide)
      const hzNow = f + (to - f) * r
      const mod = vibrato
        ? 1 + vibrato * Math.sin(tau * (4.66 * k + 0.043 * Math.sin(3 * k)))
        : 1
      x += (hzNow * mod) / hz
      x -= Math.floor(x)
      const s =
        kind === 'saw'
          ? x * 2 - 1
          : kind === 'tri'
            ? 1 - 4 * Math.abs(x - 0.5)
            : Math.sin(tau * x)
      const env =
        clamp(i / b) *
        clamp((n - 1 - i) / e) *
        value *
        (1 - swell + (swell * i) / n)
      p[0] = p[1] = s * env * gain
      value *= fall
    })
  }
  function rustle(
    time,
    f,
    seconds,
    gain,
    pan = 0,
    attack = 0.001,
    options = {},
  ) {
    const {
      q = rustleFilter.q,
      send = 0.23,
      reverse = false,
      to = f,
      cut = 1,
    } = options
    const n = samples(seconds)
    let value = 0,
      velocity = 0,
      prev = 0
    const rise = Math.max(1, samples(attack))
    const tail = (Math.log(rustleFilter.floor) * 0.749) / Math.max(1, n - rise)
    const k = 2 * Math.sin((Math.PI * f) / hz)
    const end = 2 * Math.sin((Math.PI * to) / hz)
    const damp = 1 / q
    render(time, n, pan, send, (i, p) => {
      const b = k + (end - k) * (i / n)
      const j = reverse ? n - 1 - i : i
      const env = j < rise ? j / rise : Math.exp((j - rise) * tail)
      const white = random() * 2 - 1
      value += b * velocity
      velocity += b * (white - value - damp * velocity)
      const noise = velocity * damp
      prev += cut * (noise - prev)
      p[0] = p[1] = prev * gain * env
    })
  }
  function bell(time, index, gain = 1, pan = 0, length = 2.48, stop = false) {
    if (index === 9 && time < title)
      throw Error('The tenth bell belongs to the title')
    const f = index === 'F' ? pitch(77) : notes[index]
    if (index === 'F' && time < drop) throw Error('Premature F bell')
    mark(time, stop ? 'choke' : 'bell', index)
    if (stop) {
      hit('metal', time, 0.517 * gain, pan, 0.56 + f * 0.00057, 0.06, {
        send: 0,
        attack: 0.0007,
        release: 0.016,
      })
      wave(time, f * 3.614, 0.047, 0.036 * gain, -pan, {
        attack: 0.001,
        decay: 4.31,
        send: 0,
        release: 0.009,
      })
    }
    for (const { pitch, amp, seconds } of bellPartials(f, length)) {
      wave(
        time,
        pitch,
        stop ? 0.06 : seconds,
        amp * gain * (stop ? 0.394 : 1),
        pan,
        {
          attack: 0.005,
          decay: stop ? 1.36 : 6.23,
          release: stop ? 0.005 : 0.078,
          send: stop ? 0 : 0.613,
        },
      )
      if (!stop)
        wave(
          time + 0.009,
          pitch * 1.00152,
          seconds * 0.934,
          amp * gain * 0.22,
          -pan * 0.674,
          { attack: 0.017, send: 0.78 },
        )
    }
    rustle(time, 2470, 0.057, gain * 0.143, pan, 0.0005, {
      send: stop ? 0 : 0.31,
    })
    if (!stop)
      wave(time, f / 2, length * 1.56, 0.038 * gain, pan * 0.44, {
        attack: 0.016,
        send: 0.51,
      })
  }
  function choke(time, index, level = 1, pan = 0) {
    bell(time, index, level, pan, 1, true)
  }
  function blow(time, level = 1, tail = 2.921, pan = 0, cut = false) {
    const send = cut ? 0 : 0.729
    mark(time, 'drum')
    hit('large', time, level * 0.921, pan, 0.892, tail, { send })
    hit('deep', time + 0.015, level * 0.63, -pan, 0.648, tail, { send })
    wave(time, 80, tail, 0.629 * level, 0, {
      to: 38,
      slide: 0.25,
      decay: 5.98,
      attack: 0.006,
      send: send * 0.211,
    })
    wave(time, 165, Math.min(0.868, tail), 0.272 * level, pan, {
      to: 82,
      slide: 0.15,
      attack: 0.002,
      decay: 7.61,
      kind: 'tri',
      send: send * 0.53,
    })
    wave(time, 121, Math.min(0.317, tail), 0.329 * level, pan, {
      to: 60,
      slide: 0.069,
      decay: 5.417,
      send: send * 0.32,
    })
    rustle(time, 2086, 0.129, 0.673 * level, pan, 0.0004, { send })
    rustle(
      time + 0.008,
      257,
      Math.min(1.186, tail),
      1.36 * level,
      -pan,
      0.001,
      { send },
    )
  }
  function drone(t, k, len, level, wrong = false) {
    const f = pitch(k)
    wave(t, f, len, 0.163 * level, -0.203, {
      attack: 0.43,
      release: 0.26,
      decay: 0.419,
      kind: 'tri',
      send: 0.347,
    })
    wave(t, f * (wrong ? wrongRatio : 1.003), len, 0.102 * level, 0.353, {
      attack: 0.601,
      release: 0.32,
      decay: 0.27,
      kind: 'tri',
      send: 0.628,
    })
    wave(t, f * 0.5, len, 0.187 * level, 0, {
      attack: 0.21,
      release: 0.163,
      decay: 0.337,
      send: 0.093,
    })
  }
  function bird(time, gain) {
    trill.forEach((f, i) => {
      const s = time + i * 0.094
      wave(s, f, 0.143, 0.056 * gain, -0.354 + 0.086 * i, {
        attack: 0.012,
        to: 1.194 * f,
        slide: 0.101,
        decay: 3.241,
        send: 0.646,
      })
      wave(s, 2 * f, 0.108, 0.012 * gain, -0.263 + 0.063 * i, {
        attack: 0.011,
        to: 1.194 * 2 * f,
        slide: 0.1,
      })
    })
  }
  function soften(pcm) {
    const [end] = gaps[edit][0]
    const breath =
      edit === 'main'
        ? [
            [29.45, 30.06, 30.83, 0.29],
            [44.63, 45.21, 45.97, 0.324],
          ]
        : [
            [0.78, 1.05, 1.36, 0.61],
            [8.72, 8.99, 9.47, 0.61],
          ]
    const low = [0, 0]
    for (let i = 0; i < samples(end); i++) {
      const t = i / hz
      let gain = edit === 'main' ? 1.081 : 1.036
      for (const [a, b, c, v] of breath) {
        if (t <= a || t >= c) continue
        const u = t < b ? (t - a) / (b - a) : (c - t) / (c - b)
        gain -= (1 - v) * u * u * (3 - 2 * u)
      }
      for (let k = 0; k < 2; k++) {
        const ix = 2 * i + k
        low[k] += 0.339 * (pcm[ix] - low[k])
        pcm[ix] = (0.84 * low[k] + 0.16 * pcm[ix]) * gain
      }
    }
  }
  function mix() {
    let before = 0
    for (const end of stops) {
      const music = dry.subarray(2 * before, 2 * end)
      surround(music, wet.subarray(2 * before, 2 * end))
      const at = music.length / (2 * hz)
      fadeToBlack(music, at, at, 0.004)
      before = end
    }
    const pcm = dry
    soften(pcm)
    const fall = samples(edit === 'main' ? 84.57 : 15.97)
    const shut = samples(edit === 'main' ? 88 : 17.5)
    for (let i = fall; i < shut; i++) {
      const trail = Math.exp(
        (edit === 'main' ? -4.75 : -3.14) * ((i - fall) / (shut - fall)) ** 1.6,
      )
      pcm[2 * i] *= trail
      pcm[2 * i + 1] *= trail
    }
    const gate = (t, until, fade = 0.007) => fadeToBlack(pcm, t, until, fade)
    for (const [start, end] of gaps[edit]) gate(start - 0.036, end)
    gate(length - 0.02, length, 0.177)
    if (!pcm.every(Number.isFinite)) throw Error('Non-finite sample in ' + edit)
    return { pcm, sheet: sheet.sort((a, b) => a.sample - b.sample) }
  }
  return {
    mark,
    finale,
    random,
    note,
    hit,
    rustle,
    wave,
    bell,
    choke,
    blow,
    drone,
    bird,
    mix,
  }
}
