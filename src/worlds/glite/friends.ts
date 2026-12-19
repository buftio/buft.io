import {
  type Attach,
  honey,
  ivory,
  jam,
  Sculpture,
  mint,
  plum,
} from '../../three/clay/sculpture'

const cocoa = '#50283a'
const skin = '#ffc49c'
const blush = '#ff796b'
const ink = '#251832'
const sea = '#45baba'
const porcelain = '#d5fff1'

function learner() {
  const m = new Sculpture()
  m.oval(skin, [0, 0.225, 0], [0.282, 0.278, 0.271])
  m.oval(cocoa, [0, 0.284, -0.084], [0.31, 0.28, 0.262])
  m.oval(cocoa, [-0.12, 0.437, 0.117], [0.184, 0.095, 0.124], 0.51)
  m.oval(cocoa, [0.121, 0.442, 0.103], [0.167, 0.091, 0.125], -0.45)
  m.oval(jam, [-0.064, 0.504, -0.141], [0.152, 0.077, 0.144], 0.34)
  m.oval(cocoa, [-0.083, 0.583, -0.188], [0.164, 0.147, 0.163])
  m.oval('#83404a', [-0.213, 0.618, -0.15], [0.022, 0.071, 0.041], -0.44)
  for (const s of [-1, 1]) {
    m.oval(skin, [s * 0.266, 0.205, 0.038], [0.06, 0.074, 0.046])
    m.oval(honey, [s * 0.302, 0.161, 0.059], [0.025, 0.026, 0.026])
    m.oval(cocoa, [s * 0.244, 0.327, 0.087], [0.046, 0.099, 0.064], s * 0.14)
    m.oval(blush, [s * 0.16, 0.173, 0.217], [0.063, 0.033, 0.019], 0, s * 0.58)
    m.oval(ink, [s * 0.109, 0.254, 0.247], [0.034, 0.049, 0.025], 0, s * 0.42)
    m.oval(ivory, [s * 0.106 - 0.009, 0.272, 0.268], [0.011, 0.012, 0.009])
    m.oval(
      cocoa,
      [s * 0.116, 0.336, 0.224],
      [0.05, 0.014, 0.016],
      -s * 0.21,
      s * 0.44,
    )
  }
  m.oval('#fc9979', [0, 0.209, 0.264], [0.034, 0.027, 0.034])
  m.stroke(plum, 0.012, [
    [-0.065, 0.157, 0.255],
    [-0.016, 0.125, 0.256],
    [0.051, 0.146, 0.255],
  ])
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4
    m.oval(
      ivory,
      [
        -0.259 - 0.024 * Math.sin(a),
        0.414 + 0.045 * Math.cos(a),
        0.133 - 0.038 * Math.sin(a),
      ],
      [0.035, 0.036, 0.035],
    )
  }
  m.oval(honey, [-0.281, 0.414, 0.147], [0.034, 0.034, 0.034])
  return m.finish().rotateY(-0.48)
}

function tutor() {
  const m = new Sculpture()
  m.oval(sea, [0, 0.22, 0], [0.35, 0.306, 0.301])
  m.oval(porcelain, [0, 0.218, 0.208], [0.291, 0.192, 0.106])
  for (const s of [-1, 1]) {
    m.oval('#246a7b', [s * 0.33, 0.211, 0], [0.058, 0.114, 0.108])
    m.oval(honey, [s * 0.369, 0.215, 0], [0.044, 0.084, 0.081])
    m.oval(ivory, [s * 0.397, 0.234, 0.026], [0.015, 0.03, 0.025])
    m.oval(ink, [s * 0.118 - 0.01, 0.267, 0.299], [0.042, 0.06, 0.025])
    m.oval(ivory, [s * 0.118 - 0.021, 0.288, 0.321], [0.014, 0.016, 0.009])
    m.oval(blush, [s * 0.177, 0.184, 0.289], [0.051, 0.025, 0.014], 0, s * 0.34)
  }
  m.stroke(ink, 0.014, [
    [-0.071, 0.193, 0.311],
    [0, 0.145, 0.307],
    [0.071, 0.193, 0.311],
  ])
  return m.finish()
}

function bowTie() {
  const m = new Sculpture()
  for (const s of [-1, 1]) {
    m.oval(jam, [s * 0.083, 0.939, 0.211], [0.085, 0.069, 0.041], 0, s * 0.33)
    m.oval('#ff826e', [s * 0.099, 0.97, 0.247], [0.031, 0.008, 0.008], s * 0.33)
  }
  m.oval(honey, [0, 0.94, 0.246], [0.047, 0.046, 0.036])
  return m.finish()
}

function cardigan() {
  const m = new Sculpture()
  m.oval(jam, [0, 0.953, 0], [0.252, 0.084, 0.228])
  m.oval('#ff7258', [-0.147, 0.923, 0.169], [0.084, 0.073, 0.068])
  m.oval(jam, [-0.164, 0.823, 0.165], [0.063, 0.136, 0.035], -0.26, -0.55)
  m.oval(honey, [-0.18, 0.764, 0.18], [0.064, 0.021, 0.036], -0.26, -0.55)
  for (const y of [0.765, 0.661, 0.557]) {
    m.oval(ivory, [0, y, 0.203], [0.023, 0.024, 0.013])
  }
  return m.finish()
}

function sleeve(robot: boolean, side: number) {
  const m = new Sculpture()
  const color = robot ? sea : '#ef9369'
  const hand = robot ? porcelain : skin
  const reach = robot ? 0.149 : 0.175
  const x = side * (robot ? 0.115 : 0.057)
  const y = robot && side === 1 ? -0.077 : -reach
  m.oval(color, [x * 0.16, -0.082, 0], [0.081, 0.136, 0.084], x * 1.9)
  m.stroke(color, 0.069, [
    [x * 0.28, -0.12, 0],
    [x * 0.59, -reach, 0.06],
    [x, y, 0.158],
  ])
  m.oval(robot ? mint : ivory, [x * 0.93, y, 0.146], [0.081, 0.08, 0.043])
  m.oval(hand, [x, y, 0.214], [0.076, 0.069, 0.084])
  m.oval(
    hand,
    [x - side * 0.043, y + 0.054, 0.209],
    [0.036, 0.054, 0.04],
    side * 0.4,
  )
  return m.finish()
}

export function dressFriends(attach: Attach) {
  attach('LearnerHead', learner())
  attach('TutorHead', tutor())
  attach('Learner', cardigan())
  attach('Tutor', bowTie())
  for (const side of ['L', 'R']) {
    attach('TutorArm' + side, sleeve(true, side === 'L' ? -1 : 1))
    attach('LearnerArm' + side, sleeve(false, side === 'L' ? -1 : 1))
  }
}
