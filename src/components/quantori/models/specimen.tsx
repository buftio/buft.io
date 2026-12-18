'use client'

import {
  BufferAttribute,
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type MeshStandardMaterial,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { V3 } from '../layout'

export const PROTEIN: V3 = [0, 1.6, -4]

const plum = new Color('#382151')

export function tint(part: BufferGeometry, color: string, shaded = false) {
  const normals = part.attributes.normal
  const paint = new Color(color)
  const ink = new Color()
  const colors = new Float32Array(normals.count * 3)
  for (let i = 0; i < normals.count; i++) {
    ink.copy(paint)
    if (shaded) {
      const y = normals.getY(i)
      const z = normals.getZ(i)
      ink.lerp(plum, Math.max(0, 0.32 - 0.52 * y - 0.14 * z))
    }
    ink.toArray(colors, i * 3)
  }
  part.setAttribute('color', new BufferAttribute(colors, 3))
  return part
}

const lobes: [V3, V3, string][] = [
  [[0, 0, 0], [2.4, 2.4, 2.4], '#39659a'],
  [[-0.95, 0.55, -0.35], [1.52, 1.68, 1.54], '#7399cd'],
  [[1, 0.45, -0.25], [1.65, 1.7, 1.7], '#508aa7'],
  [[-0.75, -0.65, 0.05], [1.48, 1.45, 1.5], '#8b79b2'],
  [[0.85, -0.7, -0.05], [1.52, 1.42, 1.5], '#758cc1'],
  [[0.1, 1.05, -0.45], [1.58, 1.42, 1.5], '#5664a0'],
  [[-0.1, -0.93, -0.35], [1.42, 1.22, 1.4], '#495481'],
  [[-1.55, -0.1, -0.6], [1.1, 1.12, 1.1], '#336586'],
  [[1.6, 0, -0.6], [1.1, 1.08, 1.1], '#9181ad'],
]

// A helix bent around the folded surface, with its ends buried in the lobes.
function helix(start: number, depth: number, color: string) {
  const points = Array.from({ length: 49 }, (_, i) => {
    const t = i / 48
    const turn = t * Math.PI * 6
    const angle = start + t * 1.16 + 0.115 * Math.cos(turn)
    const radius = 1.47 + 0.21 * Math.sin(turn) - 0.26 * (2 * t - 1) ** 8
    const z = depth - 0.21 * Math.cos(turn) - 0.46 * (2 * t - 1) ** 8
    return new Vector3(
      radius * Math.cos(angle),
      radius * 0.94 * Math.sin(angle),
      z,
    )
  })
  return tint(
    new TubeGeometry(new CatmullRomCurve3(points), 96, 0.073, 8),
    color,
    true,
  )
}

function specimen() {
  const bead = new SphereGeometry(0.5, 26, 16)
  const parts = lobes.map(([at, size, color]) =>
    tint(
      bead
        .clone()
        .scale(...size)
        .translate(...at),
      color,
      true,
    ),
  )
  parts.push(
    helix(1.82, 0.5, '#9be8d4'),
    helix(-1.05, 0.68, '#9be8d4'),
    tint(bead.clone().scale(2.05, 1.85, 0.5).translate(0, 0, 1.08), '#25254d'),
  )

  const rim = (radius: number, tube: number, z: number, color: string) =>
    tint(
      new TorusGeometry(radius, tube, 10, 72)
        .scale(1, 0.91, 1)
        .translate(0, 0, z),
      color,
      true,
    )
  parts.push(
    rim(1.015, 0.108, 1.035, '#30345f'),
    rim(1, 0.077, 1.12, '#65bebb'),
    rim(0.928, 0.021, 1.166, '#ffbf69'),
  )
  const dot = new SphereGeometry(0.5, 8, 5)
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18
    const large = i % 3 === 0
    const tick = dot
      .clone()
      .scale(large ? 0.056 : 0.021, 0.017, 0.012)
      .rotateZ(a)
      .translate(Math.cos(a), 0.91 * Math.sin(a), 1.196)
    parts.push(tint(tick, large ? '#fff5d9' : '#336d82'))
  }

  const stage = (
    radius: number,
    y: number,
    height: number,
    color: string,
    band = false,
  ) =>
    tint(
      new CylinderGeometry(radius, radius, height, 64, 1, band).translate(
        0,
        y - PROTEIN[1],
        0,
      ),
      color,
    )
  parts.push(
    stage(1.57, 0.056, 0.11, '#232348'),
    stage(1.58, 0.052, 0.015, '#58e5ff', true),
    stage(1.53, 0.17, 0.012, '#fbc98a', true),
    stage(1.54, 0.119, 0.022, '#ffac58'),
    stage(1.52, 0.155, 0.055, '#44738a'),
    stage(1.39, 0.185, 0.012, '#1b1c42'),
    stage(1.27, 0.198, 0.015, '#79fafa'),
    stage(1.23, 0.207, 0.012, '#162449'),
    stage(1.13, 0.214, 0.009, '#3a7993'),
    stage(1.11, 0.222, 0.012, '#132344'),
  )
  const bar = new BoxGeometry()
  for (let i = 0; i < 72; i++) {
    const a = (Math.PI * i) / 36
    const major = i % 6 === 0
    const notch = bar
      .clone()
      .scale(major ? 0.146 : 0.06, 0.018, 0.023)
      .rotateY(-a)
      .translate(Math.cos(a) * 1.455, 0.183 - PROTEIN[1], Math.sin(a) * 1.455)
    parts.push(tint(notch, major ? '#ffbc6a' : '#86dedc'))
  }
  return mergeGeometries(parts)
}

let model: BufferGeometry | undefined
export const protein = () => (model ??= specimen())

const enamel: MeshStandardMaterial['onBeforeCompile'] = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `float facing=max(0.,dot(normalize(vViewPosition),normal));
      float rim=pow(1.-min(1.,facing),3.)*(1.-smoothstep(.68,.97,normal.y));
      vec3 light=mix(vec3(.037,.49,.81),vec3(.86,.49,.22),smoothstep(.28,.9,normal.x));
      outgoingLight+=rim*light*(.36+.34*normal.y);
      #include <opaque_fragment>`,
  )
}

export function Protein() {
  return (
    <mesh position={PROTEIN} geometry={protein()} castShadow receiveShadow>
      <meshStandardMaterial
        vertexColors
        roughness={0.38}
        onBeforeCompile={enamel}
      />
    </mesh>
  )
}
