export function swell(o, start, end, v = 1) {
  const { hit, wave, rustle, note, mark } = o
  const len = end - start
  mark(start, 'riser')
  rustle(start, 197, len, 0.285 * v, -0.463, len - 0.006, {
    to: 2697,
    cut: 0.53,
    send: 0.47,
  })
  rustle(start + 0.039, 493, len - 0.039, 0.139 * v, 0.439, len - 0.043, {
    to: 4280,
    cut: 0.53,
    send: 0.616,
  })
  for (const [base, gain] of [
    [146.832, 0.078],
    [293.664, 0.044],
    [440, 0.032],
  ]) {
    wave(start, base, len, 0.798 * gain * v, -0.23, {
      attack: len - 0.019,
      kind: 'tri',
      to: base * 2.003,
      decay: 0.019,
      send: 0.318,
    })
    wave(start, base * 1.5, len, gain * v, 0.27, {
      attack: len - 0.049,
      kind: 'saw',
      to: base * 3,
      decay: 0.184,
      send: 0.22,
    })
  }
  const long = len >= 2
  hit(long ? 'rise' : 'inhale', start, 0.622 * v, 0.37, 1, len, {
    offset: Math.max(0, (long ? 7.15 : 1.4) - len),
    attack: Math.min(0.23, len * 0.16),
    release: 0.014,
    send: 0.17,
  })
  hit('crash', start, 0.604 * v, 0.193, 0.891, len, {
    reverse: true,
    attack: len * 0.77,
    send: 0.34,
    release: 0.009,
  })
  hit('gong', start, 0.754 * v, -0.231, 1.008, len, {
    reverse: true,
    attack: len * 0.733,
    release: 0.009,
  })
  if (len >= 1.8) {
    hit('roll', start, 0.579 * v, 0.143, 1, len, {
      offset: Math.max(0, 5.707 - len),
      attack: len * 0.684,
      release: 0.007,
    })
    hit('thunder', start, 0.683 * v, 0.18, 0.857, len, {
      offset: 4.139,
      attack: len * 0.631,
      release: 0.014,
    })
    for (const [part, key, pan] of [
      ['violin', 69, -0.42],
      ['viola', 62, 0.38],
      ['tremolo', 74, -0.243],
    ]) {
      note(part, start, key, len, 0.671 * v, pan, {
        slide: 2,
        attack: len * 0.82,
        rise: 0.81,
        release: 0.025,
      })
    }
  }
}
function crossings(o, fx) {
  const { hit, note, rustle, bell, blow, wave, choke } = o
  fx.fire(14, 1)
  hit('chime', 14, 0.264, 0.314, 0.799, 1.669)
  rustle(14.208, 392, 1.132, 0.82, -0.241, 0.125, { to: 2803 })
  fx.whistle(16.317, 0.93, -0.281)
  fx.fire(16.339, 1.41, -0.326)
  fx.glass(18.042, 0.23, 1.257)
  fx.pen(19)
  hit('gears', 19.738, 0.252, 0.127, 1.074, 0.431)
  hit('rim', 20.946, 0.981, -0.129, 0.844, 0.249)
  rustle(21, 285, 1.966, 0.728, -0.472, 0.048, { to: 114, send: 0.453 })
  note('tremolo', 21, 62, 1.98, 0.691, 0.41, {
    attack: 0.36,
    slide: 1.097,
    rise: 0.631,
    release: 0.015,
  })
  swell(o, 21.5, 23, 0.431)
  fx.blink(23, 2, 1.037)
  blow(23, 0.736, 0.339, 0, true)
  for (let i = 0; i < 8; i++) {
    const t = 24.5 + 0.25 * i
    hit('gears', t, 0.309, i % 2 ? 0.17 : -0.156, 1.418, 0.19, {
      attack: 0.005,
      release: 0.033,
      send: 0.186,
      offset: 0.125 * (i % 4),
    })
    hit('click', t, 0.192, 0.073, 1.192, 0.138)
  }
  for (let i = 0; i < 3; i++) {
    const t = 24.63 + 0.5 * i,
      p = -0.486 + 0.486 * i
    hit('metal', t, 0.364, p, 0.937 + i * 0.074, 0.394)
    hit('rim', t, 0.615, p, 0.873, 0.479)
    wave(t, 1210 + 210 * i, 0.327, 0.093, p, { send: 0.438 })
  }
  hit('click', 26, 0.73, -0.273, 0.47, 0.197)
  fx.whistle(26.263, 0.687, 0.276)
  fx.fire(26.564, 0.99, -0.373)
  note('horn', 28, 43, 2.38, 0.834, 0.327, { attack: 0.276, send: 0.721 })
  note('trombone', 28.021, 38, 2.16, 0.864, -0.248, {
    attack: 0.174,
    send: 0.684,
  })
  wave(28.014, 98, 2.433, 0.122, 0.099, {
    attack: 0.518,
    kind: 'tri',
    to: 97,
    send: 0.579,
    decay: 0.943,
  })
  wave(28.047, 149, 2.216, 0.079, 0.153, {
    attack: 0.473,
    decay: 1.14,
    send: 0.645,
  })
  rustle(28, 467, 1.814, 0.931, -0.42, 0.061, { to: 1552, send: 0.543 })
  fx.wing(30.151, 1.761)
  fx.wing(30.739, 1.06, -1)
  fx.fire(31.239, 1.181, 0.44)
  fx.pen(32.5)
  swell(o, 32.746, 33.5, 0.493)
  blow(33.5, 0.896, 1.406)
  hit('splash', 33.5, 0.687, 0.22, 1.11, 1.196)
  fx.blink(34, 5, 0.837)
  blow(34, 0.761, 0.582)
  choke(34.725, 4, 1.32, 0.583)
  choke(34.9, 1, 1.21, -0.413)
  hit('stick', 35, 0.298, 0.27, 0.715, 0.313)
  rustle(35.192, 2002, 0.813, 0.397, -0.483, 0.033, { to: 3762 })
  blow(36.25, 0.942, 1.743)
  fx.hire(36.25)
  fx.glass(37.36, 0.274, 0.761)
  for (let j = 0; j < 6; j++)
    hit(
      j % 2 ? 'mallet' : 'deep',
      38 + j * 0.25,
      j % 2 ? 0.372 : 0.681,
      j % 2 ? -0.32 : 0.268,
      1.09 + 0.11 * j,
      0.623,
    )
  fx.fire(38.667, 1.311, -0.164)
  hit('bronze', 38.711, 0.367, 0.366, 0.356, 0.761)
  o.bird(39.648, 1.271)
  fx.blink(41, 6, 1.145)
  blow(41, 0.851, 0.372, 0, true)
  for (let j = 0; j < 3; j++) {
    bell(41.5 + 0.442 * j, 4 + j, 0.938, (j - 1) * 0.391, 1.37)
    fx.glass(41.5 + 0.439 * j, (j - 1) * 0.427, 1.184)
  }
  rustle(43, 553, 0.681, 1.076, 0.043, 0.22, { to: 2068 })
  swell(o, 43, 44, 0.524)
  fx.blink(44, 1, 0.996)
  blow(44, 0.914, 0.496)
  for (let j = 0; j < 3; j++)
    choke(44.665 + j * 0.129, 7 - j * 2, 1.266, (j - 1) * 0.374)
}
export function siege(o, fx) {
  crossings(o, fx)
  const { note, hit, rustle, wave, bell, choke, blow } = o
  hit('splash', 45, 1.04, -0.274, 0.805, 3.553)
  for (const [t, key, d] of [
    [45, 50, 2],
    [47, 57, 1.5],
    [48.5, 62, 1.5],
    [50.5, 50, 1.5],
    [52, 45, 2.837],
    [55, 57, 1.5],
    [56.5, 50, 3.46],
  ]) {
    note('horn', t, key, d, 0.861, -0.151, { attack: 0.045, release: 0.178 })
    note('trombone', t, key - 12, d, 0.699, 0.204, { rise: 0.244, send: 0.483 })
  }
  fx.wing(45.021, 1.067)
  choke(47.382, 6, 1.042, -0.623)
  choke(47.918, 5, 1.042, 0.566)
  hit('chime', 48.5, 0.427, 0.19, 0.883, 1.31)
  fx.blink(50, 8, 1.213)
  blow(50, 0.96, 0.314, 0, true)
  fx.whistle(50.584, 0.731, -0.293)
  fx.glass(51.58, 0.484, 1.787)
  wave(52, 63, 3.788, 0.337, 0, {
    attack: 0.109,
    decay: 1.471,
    kind: 'tri',
    vibrato: 0.0131,
  })
  wave(52.013, 126, 3.438, 0.094, 0.109, {
    attack: 0.218,
    decay: 1.995,
    kind: 'saw',
    vibrato: 0.023,
  })
  hit('scrape', 52, 0.531, -0.183, 0.416, 3.61, { edge: 0.37 })
  hit('gong', 52, 0.734, 0.146, 0.618, 3.354)
  for (let k = 0; k < 19; k++) {
    const t = 52 + 0.135 * k
    rustle(
      t,
      297 + 671 * o.random(),
      0.392,
      0.346,
      (o.random() - 0.5) * 1.6,
      0.017,
      { to: 2324 },
    )
    hit(
      'rim',
      t,
      0.17,
      k % 2 ? 0.462 : -0.451,
      0.461 + 0.361 * o.random(),
      0.342,
    )
  }
  for (let i = 0; i < 5; i++) {
    const t = 54 + i * 0.25,
      p = 0.57 * Math.sin(i * 1.18 - 0.625)
    bell(t, [2, 4, 5, 7, 8][i], 1.157, p, 2.78)
    fx.fire(t, 0.945, p)
  }
  hit('crash', 55, 0.736, 0.26, 0.792, 2.602)
  rustle(55, 334, 1.431, 1.338, -0.31, 0.281, { to: 3212 })
  note('trumpet', 55, 69, 1.336, 0.491, 0.254, { rise: 0.31 })
  for (let i = 0; i < 7; i++)
    choke(57 + i * 0.25, 8 - i, 1.126, i % 2 ? 0.321 : -0.457)
  fx.pen(58)
  hit('rim', 58.771, 0.422, -0.336, 0.824, 0.496)
  rustle(59.114, 701, 0.273, 0.593, -0.286, 0.052, { to: 119 })
  swell(o, 56, 60, 1.181)
  fx.embers(60, 64, 0.684)
  fx.walk()
}
