import * as THREE from 'three'
import { dice, Sculpt, halo, type V, tau } from '../spring/sculpt'
import { type Motion, type Table, bench } from './table'
import { mapleLeaf } from './maple'

const honey = '#ffc068',
  cherry = '#922f1a',
  coal = '#341c25',
  copper = '#c87230'
function lantern(root: THREE.Group, glow: THREE.Texture) {
  const lamp = new THREE.Group()
  root.add(lamp)
  const metal = new Sculpt()
  const light = new Sculpt()
  for (const [color, y, r, h] of [
    [coal, 0.054, 0.672, 0.102],
    [cherry, 0.143, 0.648, 0.135],
    [copper, 0.225, 0.617, 0.062],
    [coal, 0.293, 0.591, 0.09],
    [coal, 1.321, 0.577, 0.077],
    [honey, 1.372, 0.635, 0.047],
    [cherry, 1.419, 0.679, 0.1],
    [coal, 1.492, 0.583, 0.052],
  ] as const)
    metal.pillar(color, [0, y, 0], r, h, 12)
  light.pillar('#ffca69', [0, 0.826, 0], 0.526, 0.996, 24)
  light.pillar('#ffe187', [0, 0.806, 0], 0.531, 0.815, 24)
  light.pillar('#fff6ae', [0, 0.812, 0], 0.536, 0.695, 24)
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    const x = Math.cos(a),
      z = Math.sin(a)
    metal.pillar(cherry, [x * 0.548, 0.82, z * 0.548], 0.024, 1.004, 6)
    metal.ball(honey, [0.609 * x, 0.212, 0.609 * z], [0.045, 0.05, 0.045])
    metal.stick(
      coal,
      [x * 0.127, 1.579, z * 0.127],
      [x * 0.601, 1.506, z * 0.601],
      0.021,
      0.95,
      6,
    )
  }
  for (const h of [0.434, 0.499, 1.138, 1.205])
    metal.hoop(copper, [0, h, 0], 0.545, 0.019, [Math.PI / 2, 0, 0], 36)
  metal.pillar(copper, [0, 1.53, 0], 0.473, 0.127, 12, 0.52)
  metal.pillar(coal, [0, 1.626, 0], 0.27, 0.102, 12, 0.95)
  metal.pillar(honey, [0, 1.688, 0], 0.098, 0.054)
  metal.hoop(copper, [0, 1.853, 0], 0.17, 0.031, [0.24, 0.35, 0], 24)
  metal.mesh(lamp)
  const shade = light.mesh(lamp, 'light')
  const bloom = halo(lamp, glow, [0.05, 0.92, 0.22], '#ff7e24', 4.1, 0.77)
  const fleck = halo(lamp, glow, [0.14, 1.04, 0.48], '#ffcd6d', 1.89, 0.72)
  return { lamp, shade, bloom, fleck }
}

function tea(root: THREE.Group, glow: THREE.Texture) {
  const cup = new THREE.Group()
  const ceramic = new Sculpt()
  const blue = '#163748',
    milk = '#ffe5b4',
    glaze = '#376777'
  ceramic.pillar('#5a2421', [0, 0.04, 0], 1.02, 0.085, 32, 0.96)
  ceramic.pillar(copper, [0, 0.098, 0], 0.931, 0.041, 32)
  ceramic.pillar('#882b18', [0, 0.126, 0], 0.89, 0.041, 32)
  ceramic.pillar(blue, [0, 0.202, 0], 0.38, 0.176, 32)
  ceramic.pillar(blue, [0, 0.369, 0], 0.372, 0.272, 32, 1.6)
  ceramic.pillar(glaze, [0, 0.604, 0], 0.59, 0.21, 32, 1.13)
  ceramic.hoop(milk, [0, 0.72, 0], 0.64, 0.037, [Math.PI / 2, 0, 0])
  ceramic.hoop(honey, [0, 0.699, 0], 0.667, 0.021, [Math.PI / 2, 0, 0])
  ceramic.pillar(milk, [0, 0.68, 0], 0.654, 0.054, 32)
  ceramic.pillar('#6b3918', [0, 0.718, 0], 0.59, 0.031, 48)
  ceramic.pillar('#a6631d', [0, 0.735, 0], 0.541, 0.01, 48)
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    const x = Math.cos(a),
      z = Math.sin(a)
    ceramic.ball(milk, [x * 0.634, 0.612, z * 0.634], [0.029, 0.052, 0.029])
    ceramic.stick(
      '#ffd59b',
      [0.82 * x, 0.142, 0.82 * z],
      [0.91 * x, 0.144, 0.91 * z],
      0.016,
      0.5,
    )
  }
  const leaf = new Sculpt()
  mapleLeaf(leaf, [-0.161, 0.748, 0.066], 0.222, 1.17, '#ffae35', 0.04)
  const teaLeaf = leaf.mesh(cup)
  ceramic.mesh(cup)
  const steam = Array.from({ length: 9 }, () =>
    halo(cup, glow, [0, 1, 0], '#ffedd4', 0.3, 0.16),
  )
  root.add(cup)
  return { cup, teaLeaf, steam }
}

function offcuts(root: THREE.Group) {
  const rock = new Sculpt()
  const rand = dice(17622)
  const shades = ['#79a09a', '#427076', '#e8e4bf', '#809d8a']
  for (const [x, z, size] of [
    [-3.93, 1.72, 0.242],
    [3.93, -1.147, 0.193],
    [-1.72, -3.493, 0.084],
    [2.19, 3.51, 0.102],
  ]) {
    for (let i = 0; i < 13; i++) {
      const r = size * (0.116 + Math.pow(rand(), 3))
      const side = Math.sign(x)
      const p: V = [
        x + side * rand() * 0.91,
        bench + 0.036 + r * 0.254,
        z + (rand() - 0.5) * 0.63,
      ]
      rock.rock(
        shades[Math.floor(rand() * 4)],
        p,
        [r, 0.53 * r, 0.81 * r],
        [rand() * 0.4, rand() * 6.28, rand() * 0.41],
      )
    }
  }
  rock.mesh(root)
}

export function fireside(
  root: THREE.Group,
  table: Table,
  glow: THREE.Texture,
  light: THREE.Vector4,
) {
  const { cup, teaLeaf, steam } = tea(root, glow)
  const { lamp, shade, bloom, fleck } = lantern(root, glow)
  offcuts(root)
  let dim = 0
  return (frame: Motion) => {
    const t = frame.still ? 0 : frame.t
    const { half, lampX, lampZ, lampSize } = table
    dim = frame.still
      ? Number(frame.lowLight)
      : THREE.MathUtils.damp(dim, Number(frame.lowLight), 11, frame.dt)
    const flame =
      (0.977 + 0.036 * Math.cos(t * 3.73) + 0.019 * Math.sin(t * 7.689)) *
      (1 - dim * 0.779)
    light.set(lampX, lampZ, flame, bench + 0.79 * lampSize)
    lamp.position.set(lampX, bench, lampZ)
    lamp.scale.setScalar(lampSize)
    lamp.rotation.y = -0.18
    shade.material.color.setScalar(flame)
    bloom.material.opacity = 0.75 * flame
    fleck.material.opacity = flame * 0.74
    cup.visible = half > 5.12
    if (!cup.visible) return
    cup.position.set(Math.min(5.18, half - 0.97), bench + 0.014, 1.65)
    cup.scale.setScalar(Math.min(1.06, (half - 3.84) * 0.55))
    teaLeaf.rotation.y = 0.27 * Math.cos(t * 0.66)
    for (let i = 0; i < steam.length; i++) {
      const a = (t * 0.334 + i / steam.length) % 1
      const x = 0.13 * Math.sin(a * 6.2 + t * 2.7)
      steam[i].position.set(x - a * a * 0.43, 0.76 + a * 1.66, -a * 0.36)
      steam[i].material.opacity = Math.sin(a * Math.PI) * 0.093
      steam[i].scale.setScalar(0.27 + a * 0.77)
    }
  }
}
