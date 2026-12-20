export function foley(o) {
  const { random, hit, note, mark, rustle, wave, choke } = o
  function embers(start, until, level, pan = 0) {
    mark(start, 'embers')
    for (let t = start; t < until - 0.02; t += 0.003 + 0.101 * random() ** 2) {
      const p = pan + (random() - 0.5) * 0.61
      const v = level * (0.061 + 0.91 * random() ** 4)
      const f = 934 + 4102 * random()
      const len = Math.min(until - t, 0.007 + 0.032 * random())
      rustle(t, f, len, v * 0.41, p, 0.00023, {
        send: 0.078,
        to: f * 0.627,
      })
      rustle(t, 482, len * 1.37, v * 0.594, p, 0.00039, { send: 0.075 })
      if (random() > 0.81) {
        wave(t, 1013 + 0.13 * f, 0.025, v * 0.16, p, {
          to: 195,
          attack: 0.00021,
          release: 0.009,
          slide: 0.008,
          decay: 7,
          send: 0.071,
        })
        rustle(t + 0.002, 3733, 0.09, v * 0.087, -p, 0.002, { send: 0.076 })
      }
    }
    for (let t = start; t < until - 0.037; t += 0.065 + 0.156 * random()) {
      const len = Math.min(until - t, 1.14 + 0.28 * random())
      const attack = Math.min(0.147 + 0.27 * random(), len * 0.42)
      const p = pan + 0.24 * (random() - 0.5)
      rustle(
        t,
        78 + 84 * random(),
        len,
        level * (0.31 + random() * 0.18),
        p,
        attack,
        { to: 158, cut: 0.13, send: 0.076 },
      )
      rustle(t, 1227, len, level * (0.031 + random() * 0.015), p, attack, {
        to: 742,
        cut: 0.42,
        send: 0.045,
      })
    }
  }
  function wing(t, level = 1, flip = 1) {
    mark(t, 'silk')
    rustle(t, 184, 0.447, level * 0.385, -flip * 0.82, 0.179, {
      to: 1351,
      q: 1.43,
      send: 0.31,
    })
    rustle(t + 0.128, 713, 0.628, level * 0.391, flip * 0.79, 0.154, {
      to: 159,
      q: 1.67,
      send: 0.353,
    })
    for (const [dt, pan, f] of [
      [0.042, -0.72, 1697],
      [0.221, 0.093, 2237],
      [0.375, 0.817, 1929],
    ]) {
      rustle(t + dt, f, 0.226, level * 0.092, flip * pan, 0.039, {
        to: f * 0.31,
        send: 0.162,
      })
    }
    wave(t + 0.128, 156, 0.473, level * 0.092, 0.1, {
      kind: 'tri',
      to: 61,
      slide: 0.241,
    })
  }
  function splash(t, v = 1) {
    mark(t, 'sole on water')
    hit('rim', t, 0.384 * v, -0.22, 0.532, 0.41)
    wave(t, 172, 0.72, 0.287 * v, 0, { to: 55, slide: 0.094, send: 0.493 })
    rustle(t, 442, 0.93, 0.831 * v, -0.163, 0.032, { to: 318, send: 0.6 })
    for (let i = 0; i < 18; i++) {
      const u = random(),
        p = (random() - 0.5) * 1.31
      const a = t + 0.017 + u * 0.271,
        g = v * (1.15 - u * 0.673)
      const f = 531 + 1711 * random()
      wave(a, f, 0.07, g * 0.026, p, {
        to: f * 1.53,
        slide: 0.039,
        decay: 3.251,
        send: 0.488,
      })
      rustle(a, 1248 + 1826 * u, 0.247, g * 0.108, p, 0.01)
    }
  }
  function pen(t) {
    mark(t, 'ink')
    hit('crack', t, 0.544, 0, 0.812, 0.341, { send: 0.327 })
    rustle(t, 3424, 0.179, 0.689, -0.157, 0.002, { to: 628 })
    rustle(t + 0.024, 4253, 0.196, 0.277, 0.413, 0.008)
    wave(t, 638, 0.167, 0.138, -0.032, { kind: 'tri', to: 211, slide: 0.052 })
  }
  function hire(t) {
    mark(t, 'HIRED')
    hit('click', t, 0.91, 0.164, 0.39, 0.252, { send: 0.318 })
    hit('rim', t, 0.863, -0.088, 1.245, 0.214)
    hit('stick', t + 0.004, 0.313, 0.119, 0.489, 0.259)
    wave(t, 261, 0.276, 0.286, 0, { to: 123, slide: 0.057 })
    rustle(t + 0.131, 2675, 0.336, 0.431, 0.294, 0.028)
  }
  function breath(t, len, gain) {
    mark(t, 'inward breath')
    for (const pan of [-0.284, 0.284]) {
      const p = pan < 0 ? 1 : 1.17
      rustle(t, 467 * p, len, gain * 0.824, pan, 0.049, {
        reverse: true,
        to: 1237 * p,
        send: 0.026,
      })
      rustle(t, 1086 * p, len, gain * 0.657, pan, 0.078, {
        reverse: true,
        q: 2.831,
        to: 1699 * p,
        send: 0.015,
      })
      rustle(t, 3222 * p, len, gain * 0.184, pan, 0.018, {
        reverse: true,
        send: 0.083,
      })
    }
    wave(t + 0.077, 148, len - 0.077, 0.061 * gain, 0, {
      to: 173,
      slide: len,
      attack: 0.328,
      decay: 0.01,
      send: 0.034,
      kind: 'tri',
    })
  }
  function whistle(t, v = 1, pan = 0) {
    rustle(t, 470, 0.422, 0.51 * v, pan, 0.064, { send: 0.416, to: 2476 })
    wave(t, 668, 0.334, 0.102 * v, -pan, {
      kind: 'tri',
      to: 93,
      slide: 0.127,
      send: 0.522,
    })
    hit('click', t + 0.03, 0.502 * v, pan, 0.84, 0.22)
  }
  function blink(t, index, v = 1) {
    choke(t + 0.013, index, 1.173 * v)
    hit('rim', t, 0.872 * v, 0, 0.624, 0.159, { send: 0.03, release: 0.073 })
    wave(t, 98, 0.395, 0.459 * v, 0, {
      to: 39,
      slide: 0.079,
      send: 0.034,
      release: 0.089,
      decay: 3.47,
    })
    rustle(t, 238, 0.154, v * 0.784, 0, 0.00027, { send: 0.081 })
  }
  function strike(t, v = 1) {
    mark(t, 'bronze contact')
    hit('bronze', t, 1.042 * v, 0, 0.46, 4.23)
    hit('metal', t + 0.004, 0.608 * v, 0.08, 0.668, 2.613)
    hit('crash', t, 0.891 * v, -0.162, 0.773, 6.511, { send: 0.764 })
    hit('boom', t, 0.504 * v, 0.08, 0.732, 7.35, { send: 0.604 })
    o.bell(t, 'F', 3.145 * v, 0, 5.821)
    wave(t + 0.003, 174.614, 3.49, 0.263 * v, 0, { decay: 4.641, send: 0.743 })
    wave(t + 0.006, 349.228, 4.786, 0.206 * v, -0.116, {
      decay: 4.125,
      send: 0.673,
    })
    for (let i = 0; i < 3; i++) {
      rustle(t + 0.011 * i, 913, 1.414, v * 0.32, (i - 1) * 0.662, 0.071, {
        to: 2393,
        send: 0.662,
      })
    }
  }
  function glass(time, pan, v = 1) {
    hit('metal', time, 0.21 * v, pan, 1.166, 0.71)
    for (const [k, amp] of [
      [1, 0.074],
      [1.984, 0.031],
      [3.085, 0.018],
      [4.25, 0.009],
    ]) {
      wave(time, 1244 * k, 0.851, amp * v, pan, { send: 0.432, attack: 0.0013 })
    }
  }
  function walk() {
    for (let i = 0; i < 7; i++) {
      for (const second of i < 2 ? [0] : [0, 1]) {
        const t = 66 + 0.5 * i + (second * 5) / 60
        const p = second ? 0.462 : -0.332
        mark(t, 'footstep', second + 1)
        const speed = (second ? 1.213 : 0.886) * (0.945 + random() * 0.11)
        const strength = (0.624 + i * 0.052) * (second ? 0.791 : 1)
        hit('rim', t, 0.22 * strength, p, 0.479 * speed, 0.352, {
          edge: 0.331,
          send: 0.412,
        })
        rustle(t, 326 * speed, 0.362, 0.827 * strength, p, 0.019, {
          send: 0.486,
          to: 515,
          cut: 0.48,
        })
        rustle(t + 0.009, 1260 * speed, 0.219, 0.209 * strength, p, 0.026, {
          send: 0.316,
        })
        rustle(t + 0.063, 2334 * speed, 0.321, 0.102 * strength, p, 0.028, {
          send: 0.184,
        })
        wave(t, 91 * speed, 0.271, 0.248 * strength, p * 0.43, {
          to: 41,
          slide: 0.087,
          send: 0.114,
        })
        for (let j = 0; j < 7; j++) {
          const f = 2661 + 2131 * random()
          rustle(
            t + 0.02 + 0.098 * random(),
            f,
            0.069,
            0.055 * strength,
            p + 0.175 * random(),
            0.003,
          )
        }
      }
    }
    breath(69.5, 0.495, 1.266)
  }
  function fire(t, volume, pan) {
    rustle(t, 486, 0.47, 0.41 * volume, pan, 0.006, { to: 1821, send: 0.368 })
    wave(t, 147, 0.333, 0.114 * volume, pan, {
      to: 74,
      slide: 0.118,
      kind: 'tri',
    })
  }
  function boat(t) {
    rustle(t, 278, 1.28, 0.916, 0.13, 0.359, { to: 1084 })
    note('harp', t, 74, 1.186, 0.366, -0.391)
  }
  return {
    embers,
    wing,
    splash,
    pen,
    hire,
    breath,
    whistle,
    blink,
    strike,
    glass,
    walk,
    fire,
    boat,
  }
}
