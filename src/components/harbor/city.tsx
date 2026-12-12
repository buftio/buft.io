import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

type Block = { matrix: THREE.Matrix4; color: THREE.Color; lit: boolean }
type Spot = [number, number, number]
const glow = '#ffe391',
  mint = '#61fadd',
  rose = '#ff7b69'
const roofs = ['#488398', '#596899', '#90b5b6', '#8893b8', '#327d92']

function waterfront() {
  const dock: Block[] = []
  const matrix = new THREE.Object3D()
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    lit = false,
    angle = 0,
  ) {
    matrix.position.set(x, y, z)
    matrix.scale.set(w, h, d)
    matrix.rotation.y = angle
    matrix.updateMatrix()
    dock.push({
      matrix: matrix.matrix.clone(),
      color: new THREE.Color(color),
      lit,
    })
  }
  function tower(x: number, z: number, w: number, floors: number, id: number) {
    const h = floors * 0.17 + 0.16
    const steel = roofs[id % roofs.length]
    box(x, h / 2, z, w, h, w, steel)
    box(x, h + 0.04, z, w + 0.05, 0.08, w + 0.05, '#233b5a')
    box(x, h + 0.11, z, w * 0.67, 0.08, w * 0.62, steel)
    box(x + 0.08, h + 0.18, z + 0.05, w * 0.22, 0.1, w * 0.2, '#244560')
    for (let j = 0; j < floors; j++) {
      for (let k = -1; k <= 1; k++) {
        const offset = k * w * 0.28
        const on = (j * 7 + k * 5 + id * 11) % 9 > 3
        const light = on ? (id % 3 ? glow : mint) : '#1d3656'
        box(
          x + offset,
          0.18 + j * 0.17,
          z + w / 2,
          w * 0.19,
          0.078,
          0.014,
          light,
          on,
        )
        box(
          x + w / 2,
          0.18 + j * 0.17,
          z + offset,
          0.014,
          0.078,
          w * 0.19,
          light,
          on,
        )
      }
    }
    if (floors > 6) {
      box(x, h + 0.35, z, 0.024, 0.49, 0.024, '#193552')
      box(x, h + 0.6, z, 0.05, 0.07, 0.05, rose, true)
      box(x, h - 0.02, z, w + 0.02, 0.035, w + 0.02, id % 2 ? mint : rose, true)
    }
  }
  function quay(x: number, z: number, w: number, d: number) {
    box(x, -0.18, z, w, 0.31, d, '#21314d')
    box(x, -0.025, z, w + 0.03, 0.05, d + 0.03, '#47718a')
    box(x, -0.08, z, w + 0.02, 0.024, d + 0.02, '#fbac67', true)
    for (let i = -w / 2 + 0.1; i < w / 2; i += 0.42) {
      box(x + i, -0.18, z + d / 2, 0.065, 0.36, 0.07, '#182c42')
      box(x + i, 0.02, z + d / 2, 0.06, 0.035, 0.06, glow, true)
    }
  }
  quay(-1.15, -0.56, 4.2, 2.96)
  quay(2.54, -0.18, 1.88, 2.75)
  quay(-1.27, 1.93, 3.62, 0.83)
  ;[3, 6, 10, 5, 13, 8, 4, 2, 4, 3].forEach((floors, i) => {
    tower(-2.77 + (i % 5) * 0.79, i < 5 ? -1.47 : -0.57, 0.61, floors, i)
  })
  for (let i = 0; i < 4; i++) {
    const x = -2.72 + i * 0.82
    box(x, 0.21, 0.43, 0.72, 0.42, 0.62, '#d78571')
    box(x, 0.47, 0.43, 0.77, 0.11, 0.68, '#e3b47e')
    box(x, 0.16, 0.747, 0.37, 0.32, 0.018, '#295165')
    for (let j = 0; j < 4; j++)
      box(x, 0.08 + j * 0.063, 0.76, 0.3, 0.027, 0.013, glow, true)
  }
  for (let i = 0; i < 8; i++) {
    const x = -2.81 + i * 0.43
    for (let j = 0; j < (i % 3) + 1; j++) {
      box(
        x,
        0.094 + j * 0.195,
        1.92,
        0.39,
        0.18,
        0.61,
        [rose, '#54b0ab', '#deaa58', '#436792'][(i + j) % 4],
      )
      for (let k = 0; k < 4; k++)
        box(
          x - 0.14 + k * 0.09,
          0.094 + j * 0.195,
          2.23,
          0.018,
          0.15,
          0.014,
          '#633f54',
        )
    }
  }
  for (const x of [-2.92, 0.36]) {
    box(x, -0.02, 1.21, 0.29, 0.12, 0.78, '#415267')
    for (const side of [-0.13, 0.13])
      box(x + side, 0.09, 1.21, 0.02, 0.035, 0.78, mint, true)
  }
  const bridge: Spot = [1.33, 0.04, -0.63]
  box(...bridge, 0.69, 0.11, 0.46, '#4d697e')
  for (const z of [-0.85, -0.42])
    box(1.33, 0.14, z, 0.69, 0.03, 0.04, glow, true)
  tower(2.14, -1.12, 0.58, 4, 16)
  tower(2.92, -1.12, 0.58, 6, 17)
  for (const z of [-0.25, 0.17, 0.56]) {
    box(3.14, 0.1, z, 0.48, 0.2, 0.29, '#cf7474')
    box(3.14, 0.21, z, 0.44, 0.025, 0.24, '#ffbc72')
  }
  const x = 2.2,
    z = 0.42
  for (let i = 0; i < 7; i++) {
    const r = 0.58 - i * 0.035
    box(x, 0.105 + i * 0.21, z, r, 0.21, r, i % 2 ? '#c85353' : '#fff0cd')
  }
  box(x, 1.5, z, 0.63, 0.09, 0.63, '#22334c')
  box(x, 1.69, z, 0.32, 0.28, 0.32, glow, true)
  box(x, 1.87, z, 0.54, 0.085, 0.54, rose)
  box(x, 1.96, z, 0.26, 0.1, 0.26, '#b74043')
  for (const X of [-0.2, 0.2])
    for (const Z of [-0.2, 0.2])
      box(x + X, 1.68, z + Z, 0.026, 0.31, 0.026, '#334054')
  return dock
}

function glints() {
  let seed = 113
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const blocks: Block[] = []
  const temp = new THREE.Object3D()
  for (let i = 0; i < 650; i++) {
    const x = random() * 26 - 13,
      z = random() * 22 - 11
    temp.position.set(x, -0.322, z)
    temp.scale.set(0.03 + random() * 0.21, 0.006, 0.018 + random() * 0.02)
    temp.updateMatrix()
    blocks.push({
      matrix: temp.matrix.clone(),
      color: new THREE.Color(i % 6 ? '#196080' : '#53aab8'),
      lit: true,
    })
  }
  return blocks
}

function Batch({ blocks, lit }: { blocks: Block[]; lit: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current!
    blocks.forEach(({ matrix, color }, i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [blocks])
  return (
    <instancedMesh args={[undefined, undefined, blocks.length]} ref={ref}>
      <boxGeometry />
      {lit ? <meshBasicMaterial toneMapped={false} /> : <meshLambertMaterial />}
    </instancedMesh>
  )
}

export function City() {
  const [buildings, lights] = useMemo(() => {
    const blocks = waterfront()
    return [
      blocks.filter((b) => !b.lit),
      blocks.filter((b) => b.lit).concat(glints()),
    ]
  }, [])
  return (
    <>
      <Batch blocks={buildings} lit={false} />
      <Batch blocks={lights} lit />
    </>
  )
}
