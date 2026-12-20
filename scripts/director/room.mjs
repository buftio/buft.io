import { hz, samples } from './players.mjs'

function reverb(input, stereo) {
  const size = input.length / 2
  const wet = new Float32Array(size)
  const leads = stereo ? [0.0514, 0.1041, 0.1721] : [0.0392, 0.0953, 0.1437]
  const taps = leads.map((v) => samples(v) * 2)
  for (const [i, offset] of [
    1559, 1789, 1891, 2063, 2221, 2477, 2591, 2711,
  ].entries()) {
    const n = offset + (stereo ? 71 : 0)
    const memory = new Float32Array(n)
    const decay = 0.001 ** (n / (hz * (i % 3 === 0 ? 3.91 : 2.77)))
    const smooth = 0.37 + 0.097 * (i % 4)
    let lp = 0,
      head = 0
    for (let j = 0; j < size; j++) {
      const k = j * 2 + stereo
      const feed = 0.593 * input[k] + 0.319 * input[j * 2 + (1 - stereo)]
      const delayed = memory[head]
      lp += smooth * (delayed - lp)
      memory[head] = feed + decay * lp
      wet[j] += delayed * 0.212
      if (++head === n) head = 0
    }
  }
  for (const length of [613, 449, 347, 191]) {
    const n = length + (stereo ? 37 : 0)
    const memory = new Float32Array(n)
    let head = 0
    for (let j = 0; j < size; j++) {
      const x = wet[j],
        y = memory[head] - 0.61 * x
      wet[j] = y
      memory[head] = x + 0.61 * y
      if (++head === n) head = 0
    }
  }
  const out = new Float32Array(size)
  const delay = samples(stereo ? 0.02616 : 0.02147)
  for (let j = delay; j < size; j++) {
    let now = wet[j - delay]
    const k = j * 2 + stereo
    if (k > taps[0]) now += input[k - taps[0]] * 0.346
    if (k > taps[1]) now += input[k - taps[1]] * 0.234
    if (k > taps[2]) now += input[k - taps[2]] * 0.163
    out[j] = now
  }
  return out
}
export function surround(dry, send) {
  const l = reverb(send, 0),
    r = reverb(send, 1)
  let bass = 0,
    slowL = 0,
    slowR = 0,
    envelope = 0,
    airL = 0,
    airR = 0
  for (let i = 0; i < l.length; i++) {
    const n = i * 2
    let left = dry[n] + 0.854 * l[i],
      right = dry[n + 1] + 0.854 * r[i]
    slowL += 0.00236 * (left - slowL)
    slowR += 0.00236 * (right - slowR)
    left -= slowL
    right -= slowR
    bass += 0.0111 * ((left - right) * 0.5 - bass)
    left -= bass
    right += bass
    airL += 0.336 * (left - airL)
    airR += 0.336 * (right - airR)
    left += 0.186 * (left - airL)
    right += 0.186 * (right - airR)
    const peak = (left * left + right * right) * 0.5
    envelope += (peak > envelope ? 0.0022 : 0.000154) * (peak - envelope)
    const reduction = (1 + envelope / 0.058) ** -0.262
    dry[n] = 1.58 * Math.tanh(left * reduction * 0.63)
    dry[n + 1] = 1.58 * Math.tanh(right * reduction * 0.63)
  }
  return dry
}
export function fadeToBlack(buffer, at, until, fade = 0.006) {
  const from = samples(at),
    end = samples(until),
    f = samples(fade)
  for (let i = 1; i <= f; i++) {
    const g = 0.5 - 0.5 * Math.cos((i * Math.PI) / f)
    for (let k = 0; k < 2; k++) buffer[2 * (from - i) + k] *= g
  }
  buffer.fill(0, 2 * from, 2 * end)
}
