import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import {
  type Model,
  copper,
  gold,
  ink,
  wood,
  red,
  pine,
  half,
  ivory,
  mint,
} from '@/three/clay/shaded/model'
import { lantern } from '@/travel/river/buildings'
import { winding, pig } from '@/travel/river/cargo'
import { tug } from '@/travel/river/boat'
import { Mill, Shop, Warehouse } from '@/cameos/weavers/buildings'
import { Weaving } from '@/cameos/weavers/weaving'
import { Figurine as Weaver } from '@/cameos/weavers/figurine'
import { CostSheet } from '@/carpet/cost-sheet'
import { Rug, useRugTexture } from '@/carpet/rug'
import { LoomCloth } from '@/carpet/loom-cloth'
import { loomPose, rollStart } from '@/carpet/loom-motion'
import { net } from '../story/mill'
import { has } from '../story/types'
import {
  SetPiece,
  Drift,
  Dust,
  Halo,
  Shade,
  ease,
  up,
  type StageProps,
} from './craft'
import { Horizon, Floor, cable } from './ground'
import { skyTown, crate } from './shops'
import { deskTable } from './desk'
import { Feast } from './feast'

function terrace(m: Model) {
  deskTable(m, [-7.27, 1.09, 0.84], 3.82, 2.12)
  for (let i = 0; i < 3; i++)
    winding(m, [-8.8 + 0.41 * i, 1.27, 1.21], 0.46, i * 0.23)
  lantern(m, [-5.69, 1.61, 0.24], 1.31)
  for (const d of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = -9.2 + i * 3.15
      const x = 13.37 * d
      m.box('#824337', [x, 2.78, z], [0.46, 5.56, 0.462])
      for (const h of [0.474, 4.65]) m.drum(gold, [x, h, z], 0.394, 0.33)
      if (i % 2 === 0) {
        m.rod(wood, [x, 5.31, z], [x, 6.45, z], 0.083)
        lantern(m, [x - 0.47 * d, 3.88, z], 1.37)
        if (d === 1 && i !== 4)
          cable(m, [-13.37, 6.37, z], [13.37, 6.37, z], 32, 1.22)
      }
    }
    m.box('#662f43', [0, 0.019, d * 9.65], [27.84, 0.13, 2])
    m.box(gold, [0, 0.113, d * 9.01], [27.82, 0.022, 0.111])
    m.box(wood, [d * 13.34, 5.27, -0.25], [0.43, 0.52, 21.2])
    m.box('#733348', [d * 13.63, 0.61, 0], [0.61, 1.22, 22.51])
    for (let i = 0; i < 17; i++) {
      m.box('#653240', [d * 13.61, 1.53, -10 + i * 1.29], [0.153, 0.81, 0.163])
    }
    m.box(copper, [d * 13.62, 1.92, 0], [0.23, 0.15, 22.33])
    m.box(gold, [d * 13.62, 2.01, 0], [0.25, 0.037, 22.33])
  }
  m.oval('#295772', [8.94, 0.002, -4.37], [4.04, 0.141, 1.92], undefined, 0.65)
  for (let i = -1; i < 2; i++) {
    m.box('#573643', [i * 1.45 + 7.61, 0.131, -2.691], [1.39, 0.24, 0.88])
    m.drum(wood, [i * 1.45 + 8.22, 0.356, -2.74], 0.131, 0.7)
  }
  for (let i = 0; i < 6; i++) {
    const x = -10.42 + i * 0.951
    crate(m, [x, 0, -6.93], 0.87)
    winding(m, [x, 1.13, -6.93], 0.74, half)
  }
  for (let i = 0; i < 5; i++)
    m.box(
      i % 2 ? copper : '#3d243b',
      [-11 + i * 4.44, 0.007, 5.46],
      [0.071, 0.014, 5.21],
    )
  m.drum(ink, [1.66, 0.43, 5.71], 0.149, 0.86)
  m.drum('#c87a55', [1.66, 0.881, 5.71], 0.479, 0.135)
  m.drum(ivory, [1.66, 0.992, 5.71], 0.206, 0.038)
  m.rod(mint, [1.5, 1.03, 5.71], [1.74, 1.03, 5.71], 0.021)
  m.drum(pine, [-5.53, 0.55, -3.39], 0.474, 1.09)
  m.ring(gold, [-5.53, 1.06, -3.39], 0.47, up)
}
function piglet(m: Model) {
  pig(m, [1.66, 0, 5.02], 0.69, false)
}
function thread(m: Model) {
  m.drum(gold, [0, 0, 0], 0.11, 1.08)
  m.drum('#b9296c', [0, 0, 0], 0.36, 0.793)
  for (let i = 0; i < 11; i++)
    m.ring('#ff4594', [0, (i - 5) * 0.071, 0], 0.356, [
      half,
      0,
      0.12 * Math.sin(i),
    ])
  for (const d of [-1, 1]) m.drum(gold, [0, d * 0.433, 0], 0.447, 0.092)
}
export function pennant(m: Model) {
  for (const d of [-1, 1]) {
    m.rod(gold, [d * 0.81, 3.02, 0], [d * 1.16, 2.39, 0], 0.016)
    lantern(m, [d * 1.16, 2.18, 0], 0.68)
  }
}
export function sail(m: Model) {
  m.rod(wood, [0, 0, 0], [0, 3.55, 0], 0.061)
  m.rod(gold, [-0.839, 3.06, 0], [0.839, 3.06, 0], 0.061)
  m.ring(red, [0, 3.51, 0], 0.129)
}
export function MillBoat({ run }: StageProps) {
  const cloth = useRugTexture(net)
  return (
    <Drift run={run} strength={0.031}>
      <SetPiece build={tug} />
      <SetPiece build={sail} position={[0.389, 0, -0.234]}>
        {run.view.save.doors[8] && <SetPiece build={pennant} />}
        <mesh position={[0, 2.361, -0.068]} rotation-y={Math.PI}>
          <planeGeometry args={[1.54, 1.41]} />
          <meshStandardMaterial
            map={cloth}
            roughness={0.94}
            emissiveMap={cloth}
            emissive="#ffc097"
            emissiveIntensity={0.58}
          />
        </mesh>
        <group position={[0, 2.361, 0.069]} rotation-x={half}>
          <Rug design={net} width={1.54} length={1.41} />
        </group>
      </SetPiece>
    </Drift>
  )
}
function Workshop({ run }: StageProps) {
  const s = run.view.save
  const working = has(s, 'woven')
  const motion = useRef(loomPose(0.08, 0))
  const wheel = useRef<T.Group>(null)
  const map = useRugTexture(net)
  const clock = useRef({ progress: 0, time: 0 })
  useFrame(() => {
    clock.current.progress = has(run.view.save, 'paid') ? 0.5 : 0
    clock.current.time = run.t
    const progress = run.view.settings.reduced
      ? 0.97
      : run.view.beat === 'loom'
        ? ease(run.beatTime, 0, 6.31)
        : working
          ? 0.96
          : (run.t * 0.074) % 1
    motion.current = loomPose(rollStart * progress, 0)
    if (wheel.current && !run.view.settings.reduced)
      wheel.current.rotation.y = run.t * 1.86
  }, -1)
  return (
    <>
      <group
        position={[-7.16, 1.88, 0.406]}
        rotation={[-0.41, 0.41, 0.02]}
        scale={0.716}
      >
        <CostSheet
          design={net}
          clock={clock}
          name="THE NET"
          reduced={run.view.settings.reduced}
        />
      </group>
      <Weaver
        position={[-6.24, 0, -0.79]}
        color="#75526a"
        variant={3}
        pose="wave"
        scale={1.47}
      />
      <group position={[-5.53, 1.699, -3.39]} ref={wheel}>
        <SetPiece build={thread} />
      </group>
      <Weaver
        position={[-6.33, 0, -3.49]}
        color="#a83447"
        weaver
        variant={1}
        pose="wave"
        scale={1.44}
      />
      <group position={[-0.61, 0, -4.45]} scale={1.979}>
        <Mill />
        <Weaving design={net} motion={motion} working={working} />
        <LoomCloth design={net} motion={motion} map={map} />
        <Weaver
          variant={1}
          color={mint}
          weaver
          position={[-1.15, 0.147, 1.133]}
          rotation-y={0.43}
          scale={0.84}
          pose="wave"
        />
        <mesh
          position={[-0.048, 2.035, 0]}
          rotation={[-half, 0, Math.atan2(0.7, 1.2), 'ZXY']}
          receiveShadow
        >
          <planeGeometry args={[0.98, 1.65]} />
          <meshStandardMaterial map={map} />
        </mesh>
        <Shade r={1.87} />
      </group>
      <pointLight
        position={[-0.33, 2.13, -0.921]}
        intensity={6.32}
        distance={4.61}
        color="#ffc187"
      />
      <Halo at={[-2.64, 2.36, -2.176]} size={1.33} color="#ffab4c" />
    </>
  )
}
export function Weavers({ run }: StageProps) {
  const rugs = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        ...net,
        palette: (['apricot', 'ruby', 'forest', 'night'] as const)[i % 4],
      })),
    [],
  )
  return (
    <>
      <Horizon air="#cb737c" top="#53304d" sun="#ffc17f" />
      <Floor color="#955948" type="wood" />
      <SetPiece build={skyTown} />
      <SetPiece build={terrace} />
      {!has(run.view.save, 'pig') && <SetPiece build={piglet} />}
      <Workshop run={run} />
      <Shop position={[-10.38, 0, -5.47]} rotation-y={0.659} scale={1.72} />
      <Warehouse position={[4.12, 0, -7.81]} rotation-y={-0.211} scale={1.65} />
      <group position={[8.51, 0.154, -4.08]} rotation-y={-0.32} scale={1.32}>
        <MillBoat run={run} />
      </group>
      <Feast run={run} />
      {rugs.map((design, i) => (
        <group
          key={i}
          position={[-5.96 + i * 1.34, 0.047, 4.27]}
          rotation-y={0.035 * Math.sin(i)}
        >
          <Rug design={design} width={1.245} length={1.856} />
        </group>
      ))}
      <group position={[-8.46, 0.068, 6.19]} rotation-y={0.642}>
        <Rug design={net} width={2.46} length={3.41} />
      </group>
      <Dust run={run} color="#ffcb70" span={26} />
    </>
  )
}
