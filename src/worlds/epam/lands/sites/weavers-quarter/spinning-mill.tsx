import { useFrame } from '@react-three/fiber'
import { useContext, useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  MathUtils,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Mesh,
} from 'three'
import { initialDesign } from '../../../../../components/marketdata/design'
import { useRugTexture } from '../../../../../components/marketdata/rug'
import { swatch } from '../../../../../components/paths/weave'
import { Handoff } from '../../../../../components/paths/flight/handoff'
import { MillPin, MillStop } from '../../../mill-stop'
import type { Life } from './clock'
import { C, Kit } from './kit'
import { FIELD } from './layout'

const PITCH = Math.atan2(0.7, 1.2)
const H = Math.PI / 2
const red = '#c63737'
const russet = '#7e2e42'
const teal = '#0b726d'

const site = new Vector3(-1030, 1090, 240)
const tilt = new Euler(0.64, -0.21, 0)
const scale = 168

function thread() {
  const undo = new Quaternion().setFromEuler(tilt).invert()
  const points = [
    [-1340, 1065, 405],
    [-1500, 885, 230],
    [-1360, 693, 70],
    [-1250, 467, 54],
    [-1025, 361, 37],
    [-914, 413, 45],
    [-993, 481, 51],
    [-1052, 391, 58],
    [-860, 298, 72],
    [-620, 251, 103],
    [FIELD.x0, -FIELD.south + 43, 74],
  ].map(([x, y, z]) =>
    new Vector3(x, y, z).sub(site).applyQuaternion(undo).divideScalar(scale),
  )
  return new TubeGeometry(new CatmullRomCurve3(points), 72, 0.052, 5, false)
}

function mill() {
  const k = new Kit()
  k.add(thread(), C.magenta)
  k.add(new BoxGeometry(3.75, 0.2, 2.35), C.oak, 0, 0.1, 0.08)
  k.add(new BoxGeometry(3.72, 0.06, 2.33), C.gold, 0, 0.2, 0.08)
  k.add(new BoxGeometry(3.56, 1.37, 0.17), russet, 0, 0.9, -0.86)
  k.add(new BoxGeometry(3.67, 0.33, 0.18), teal, 0, 1.44, 1.03)
  k.add(new BoxGeometry(3.72, 0.06, 0.22), C.gold, 0, 1.61, 1)
  for (let j = -5; j <= 5; j++) {
    k.add(
      new BoxGeometry(0.17, 0.17, 0.09).rotateZ(Math.PI / 4),
      j % 2 ? red : C.gold,
      j * 0.32,
      1.43,
      1.1,
    )
  }
  for (const side of [-1, 1]) {
    k.add(new BoxGeometry(0.16, 1.42, 2), C.wood, side * 1.72, 0.93, 0)
    k.add(new BoxGeometry(0.23, 0.34, 0.25), teal, side * 1.72, 0.35, 1)
    k.add(new BoxGeometry(0.18, 1.02, 0.18), C.oak, side * 1.72, 0.89, 1)
    k.add(new BoxGeometry(0.22, 0.09, 0.21), C.gold, side * 1.72, 1.1, 1)
    k.add(
      new SphereGeometry(0.125, 8, 5).scale(1, 1.45, 1),
      '#fff0a6',
      side * 1.47,
      1.09,
      1.03,
    )
    for (let n = -1; n <= 1; n++) {
      k.add(
        new BoxGeometry(0.05, 0.73, 0.35),
        C.saffron,
        side * 1.81,
        0.83,
        n * 0.54,
      )
    }
  }
  const gable = new Shape()
  gable.moveTo(-0.6, 1.6)
  gable.lineTo(0.6, 1.6)
  gable.lineTo(0.6, 2.3)
  gable.closePath()
  for (const x of [-1.2, 0, 1.2]) {
    k.add(
      new ExtrudeGeometry(gable, { depth: 2.06, bevelEnabled: false }),
      red,
      x,
      0,
      -1.03,
    )
    k.add(
      new BoxGeometry(1.38, 0.1, 2.13).rotateZ(PITCH),
      '#e85d39',
      x,
      1.95,
      0,
    )
    k.add(new BoxGeometry(0.11, 0.1, 2.17), russet, x + 0.58, 2.29, 0)
    for (let n = -2; n <= 2; n++) {
      k.add(
        new BoxGeometry(1.34, 0.032, 0.04).rotateZ(PITCH),
        '#ffc16c',
        x - 0.03,
        2.0,
        n * 0.39,
      )
    }
    k.add(
      new BoxGeometry(0.18, 0.18, 0.09).rotateZ(Math.PI / 4),
      C.gold,
      x + 0.32,
      1.79,
      1.07,
    )
  }
  k.add(new CylinderGeometry(0.16, 0.17, 0.69, 10), russet, 1.43, 2.24, -0.5)
  k.add(new CylinderGeometry(0.17, 0.17, 0.1, 10), C.stone, 1.43, 2.39, -0.5)
  k.add(new CylinderGeometry(0.22, 0.22, 0.09, 10), red, 1.43, 2.56, -0.5)
  k.add(new CylinderGeometry(0.14, 0.14, 0.06, 10), C.ink, 1.43, 2.59, -0.5)
  k.add(new BoxGeometry(2.28, 0.96, 0.16), C.ink, 0, 0.72, 0.49)
  for (let i = -7; i <= 7; i++)
    k.add(new BoxGeometry(0.037, 0.91, 0.04), C.gold, i * 0.14, 0.72, 0.62)
  k.add(new BoxGeometry(2.35, 0.14, 0.16), C.oak, 0, 1.08, 0.63)
  k.add(new BoxGeometry(2.3, 0.15, 0.18), teal, 0, 0.38, 0.68)
  k.add(
    new SphereGeometry(0.11, 10, 6).scale(3, 1, 1),
    C.magenta,
    0,
    0.69,
    0.72,
  )
  return k.geo()
}

function wagon() {
  const k = new Kit()
  k.add(new BoxGeometry(1, 0.23, 0.58), C.wood, 0, 0.25, 0)
  k.add(new BoxGeometry(1.06, 0.07, 0.61), teal, 0, 0.38, 0)
  for (const x of [-0.31, 0.31]) {
    k.add(
      new CylinderGeometry(0.16, 0.16, 0.07, 10),
      C.ink,
      x,
      0.16,
      0.29,
      0,
      H,
    )
    k.add(
      new CylinderGeometry(0.08, 0.08, 0.09, 8),
      C.gold,
      x,
      0.16,
      0.31,
      0,
      H,
    )
  }
  k.add(new SphereGeometry(0.42, 16, 10), C.magenta, 0, 0.68, 0)
  for (let i = -2; i <= 2; i++) {
    k.add(
      new TorusGeometry(0.425, 0.022, 4, 18),
      C.rose,
      0,
      0.68,
      0,
      i * 0.44,
      0.82,
    )
    k.add(
      new TorusGeometry(0.42, 0.016, 4, 18),
      '#ffb5c5',
      0,
      0.68,
      0,
      i * 0.45,
      -0.72,
    )
  }
  k.add(new SphereGeometry(0.23, 10, 7), C.folk, -0.71, 0.26, 0)
  k.add(new TorusGeometry(0.19, 0.05, 4, 10), C.magenta, -0.71, 0.16, 0, 0, H)
  k.add(new CylinderGeometry(0, 0.08, 0.15, 7), C.saffron, -0.78, 0.53, 0)
  k.add(new SphereGeometry(0.045, 8, 6), C.mint, -0.78, 0.6, 0)
  for (const side of [-1, 1]) {
    k.add(
      new SphereGeometry(0.078, 8, 6),
      C.white,
      -0.68 + side * 0.081,
      0.36,
      0.17,
    )
    k.add(
      new SphereGeometry(0.048, 8, 5),
      C.ink,
      -0.66 + side * 0.081,
      0.38,
      0.225,
    )
    k.add(
      new SphereGeometry(0.066, 6, 4),
      C.ink,
      -0.71 + side * 0.09,
      0.047,
      0.06,
    )
  }
  return k.geo()
}

export function SpinningMill({ life }: { life: RefObject<Life> }) {
  const stop = useContext(MillStop)
  const design = useMemo(() => swatch() ?? initialDesign, [])
  const rug = useRugTexture(design)
  const building = useMemo(() => mill(), [])
  const cart = useMemo(() => wagon(), [])
  useEffect(
    () => () => {
      building.dispose()
      cart.dispose()
    },
    [building, cart],
  )
  const delivery = useRef<Mesh>(null)
  useFrame(() => {
    const item = delivery.current
    if (!item) return
    const phase = (life.current.t + 1) % 15
    const send = MathUtils.smoothstep(phase, 7.8, 10.1)
    const pull =
      MathUtils.smoothstep(phase, 1, 1.7) -
      MathUtils.smoothstep(phase, 1.7, 2.1)
    const arrive = MathUtils.smoothstep(phase, 11, 12.6)
    const roll = phase < 11 ? send : arrive - 1
    const hop = Math.abs(Math.sin(roll * 13))
    item.position.set(
      -1.32 + roll * 1.46 - pull * 0.08,
      0.235 + hop * 0.045,
      1.86 - roll * 0.84,
    )
    item.rotation.z = pull * 0.07 + hop * 0.028
    item.scale.setScalar(
      phase < 11 ? 1 - MathUtils.smoothstep(phase, 9.7, 10.6) : arrive,
    )
  })
  return (
    <group position={site} rotation={tilt} scale={scale}>
      <mesh geometry={building}>
        <meshStandardMaterial vertexColors flatShading roughness={0.85} />
      </mesh>
      <Handoff prop="rug" departure>
        <mesh position={[-0.058, 2.055, 0]} rotation={[-H, 0, PITCH, 'ZXY']}>
          <planeGeometry args={[1.06, 1.8]} />
          <meshBasicMaterial map={rug} />
        </mesh>
        <mesh ref={delivery} geometry={cart}>
          <meshStandardMaterial vertexColors roughness={0.8} />
        </mesh>
      </Handoff>
      {stop && <MillPin link={stop} />}
    </group>
  )
}
