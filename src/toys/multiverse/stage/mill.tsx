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
import { Worker } from './mill/crew'
import { CarpetSail } from './mill/canvas'
import { Accounts } from './mill/accounts'
import { FirstCarpet, outOfLoom } from './mill/first-carpet'
import { Rug, useRugTexture } from '@/carpet/rug'
import { LoomCloth } from '@/carpet/loom-cloth'
import { loomPose, rollStart } from '@/carpet/loom-motion'
import { net, woven } from '../story/mill'
import { has, number } from '../story/types'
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
  winding(m, [-8.74, 1.46, 1.22], 0.399, 0.13)
  for (let i = 0; i < 4; i++) {
    m.box(
      i % 2 ? ivory : '#dfa978',
      [-6.66, 1.11 + 0.031 * i, 1.39],
      [0.88, 0.03, 0.52],
      [0, 0.21 * i - 0.27, 0],
    )
  }
  m.drum('#9f3736', [-6.39, 1.228, 1.36], 0.108, 0.026)
  m.ring(gold, [-6.39, 1.241, 1.36], 0.073, up)
  m.drum(ink, [-5.88, 1.212, 1.32], 0.168, 0.233)
  m.ring(gold, [-5.88, 1.333, 1.32], 0.134, up)
  m.rod(gold, [-5.88, 1.31, 1.32], [-5.53, 2.05, 1.35], 0.018)
  m.oval(ivory, [-5.59, 1.96, 1.35], [0.08, 0.33, 0.028], [0, 0, -0.52])
  lantern(m, [-5.69, 1.373, 0.24], 1.31)
  for (const d of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = -9.2 + i * 3.15
      const x = 13.37 * d
      m.box('#824337', [x, 2.78, z], [0.46, 5.56, 0.462])
      for (const h of [0.474, 4.65]) m.drum(gold, [x, h, z], 0.394, 0.33)
      if (i % 2 === 0) {
        m.rod(wood, [x, 5.31, z], [x, i === 6 ? 7.02 : 6.45, z], 0.083)
        lantern(m, [x - 0.47 * d, 3.88, z], 1.37)
        if (d === 1 && i !== 4)
          cable(
            m,
            [-13.37, i === 6 ? 6.95 : 6.37, z],
            [13.37, i === 6 ? 6.95 : 6.37, z],
            32,
            i === 6 ? 0.32 : 1.22,
          )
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
  cable(m, [-13.37, 6.37, -6.07], [13.37, 6.37, -2.92], 40, 1.36)
  for (const x of [-5.69, 1.13]) {
    for (const z of [1.65, 3.21, 4.77]) {
      lantern(m, [x, 0.258, z], 1.21)
    }
  }
  for (const x of [-11.54, 10.64]) {
    for (let i = 0; i < 4; i++) {
      const z = 3.8 + i * 1.15
      crate(m, [x, 0, z], 0.93)
      winding(m, [x, 1.24, z], 0.62, 0.43 * i)
    }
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
  pig(m, [0, 0, 0], 0.86, false)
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
function silverFish(m: Model) {
  m.oval('#d4ebfa', [0, 3.5, 0], [0.21, 0.089, 0.043])
  m.oval(ink, [0.11, 3.521, 0.04], [0.022, 0.022, 0.022])
  for (const side of [-1, 1])
    m.oval(
      mint,
      [-0.21, 3.5 + side * 0.053, 0],
      [0.117, 0.043, 0.032],
      [0, 0, side * -0.61],
    )
}
export function MillBoat({ run }: StageProps) {
  return (
    <Drift run={run} strength={0.031}>
      <SetPiece build={tug} />
      <SetPiece build={sail} position={[0.83, 0, 0.04]}>
        <SetPiece build={silverFish} />
        {run.view.save.doors[8] && (
          <>
            <SetPiece build={pennant} />
            {[-1, 1].map((side) => (
              <Halo
                key={side}
                at={[side * 1.16, 2.18, 0]}
                size={1.24}
                color="#ffb54b"
                strength={0.69}
              />
            ))}
          </>
        )}
        <CarpetSail run={run} />
      </SetPiece>
    </Drift>
  )
}

function strand(m: Model) {
  let start: [number, number, number] = [-5.53, 1.69, -3.1]
  for (let i = 1; i <= 22; i++) {
    const p = i / 22
    const end: [number, number, number] = [
      -5.53 + 3.42 * p,
      1.69 + 0.76 * Math.sin(Math.PI * p) + 0.54 * p,
      -3.1 + 0.02 * p,
    ]
    m.rod('#ff3284', start, end, 0.018, 2)
    start = end
  }
}

function Workshop({ run }: StageProps) {
  const s = run.view.save
  const working = has(s, 'woven')
  const motion = useRef(loomPose(0.08, 0))
  const wheel = useRef<T.Group>(null)
  const top = number(s, 'top', 2),
    bottom = number(s, 'bottom', 6)
  const rug = useMemo(
    () => (working ? net : woven(top, bottom)),
    [working, top, bottom],
  )
  const map = useRugTexture(rug)
  const loomLight = useRef<T.PointLight>(null)
  const threaded = has(s, 'spool')
  const sounded = useRef(0)
  useFrame(() => {
    const reduced = run.view.settings.reduced
    const beat = run.view.beat === 'loom' && !reduced
    const progress = beat ? ease(run.beatTime, 0.14, 5.82) : working ? 0.96 : 0
    motion.current = loomPose(rollStart * progress, 0)
    if (beat && run.beatTime > outOfLoom) {
      const row = Math.floor(motion.current.woven * 15)
      if (row > sounded.current) {
        run.music.rustle(617, 0.127, 0.113, 0, motion.current.sign * 0.62)
        sounded.current = row
      }
    }
    if (wheel.current && !reduced) wheel.current.rotation.y = run.t * 1.86
    if (loomLight.current) {
      loomLight.current.position.x = -0.61 + motion.current.shuttle * 1.7
      loomLight.current.intensity = working
        ? 12 + motion.current.packing * 4
        : threaded
          ? 8.4
          : 4.3
    }
  }, -1)
  return (
    <>
      <Accounts paid={has(s, 'paid')} />
      <Worker run={run} post="ledger" />
      <group position={[-5.53, 1.699, -3.39]} ref={wheel}>
        <SetPiece build={thread} />
      </group>
      {threaded && <SetPiece build={strand} />}
      <Halo
        at={[-5.53, 1.69, -3.07]}
        size={1.71}
        color="#ff386e"
        strength={0.44}
      />
      <Worker run={run} post="spinner">
        {!threaded && <SetPiece build={thread} scale={0.39} />}
      </Worker>
      <Worker run={run} post="loom" />
      <group position={[-0.61, 0, -4.45]} scale={1.979}>
        <Mill />
        <Weaving design={net} motion={motion} working={working} />
        <LoomCloth design={net} motion={motion} map={map} />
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
        ref={loomLight}
        position={[-0.33, 2.13, -0.921]}
        intensity={6.32}
        distance={4.61}
        color="#ffc187"
      />
      <Halo at={[-3.57, 2.32, -2.176]} size={1.06} color="#ffab4c" />
    </>
  )
}
export function Weavers({ run }: StageProps) {
  const floor = useRef<T.Group>(null)
  const showing = run.view.beat === 'loom' && !run.view.settings.reduced
  const stitching = run.view.panel === 'book' && has(run.view.save, 'aligned')
  const piggy = useRef<T.Group>(null)
  useFrame(() => {
    if (floor.current)
      floor.current.visible = !showing || run.beatTime >= outOfLoom
    if (!piggy.current || run.view.settings.reduced) return
    piggy.current.rotation.y = 0.62 + 0.47 * Math.cos(1.71 * run.t)
    piggy.current.rotation.x = 0.13 + 0.15 * Math.sin(4.37 * run.t)
  })
  const rugs = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        ...net,
        palette: (['apricot', 'ruby', 'forest', 'night'] as const)[
          (i + Math.floor(i / 4)) % 4
        ],
      })),
    [],
  )
  return (
    <>
      <group ref={floor}>
        <Horizon air="#cb737c" top="#53304d" sun="#ffc17f" />
        <Floor color="#955948" type="wood" />
        <SetPiece build={skyTown} />
        <SetPiece build={terrace} />
        {!has(run.view.save, 'pig') && (
          <group position={[1.31, 0.047, 5.45]} ref={piggy}>
            <SetPiece build={piglet} />
            <Shade r={0.38} />
          </group>
        )}
        <Workshop run={run} />
        <Shop position={[-10.38, 0, -5.47]} rotation-y={0.659} scale={1.72} />
        <Warehouse
          position={[4.12, 0, -7.81]}
          rotation-y={-0.211}
          scale={1.65}
        />
        <group position={[8.51, 0.154, -4.08]} rotation-y={-0.32} scale={1.16}>
          <MillBoat run={run} />
        </group>
        <Feast run={run} />
        {rugs.map((design, i) => (
          <group
            key={i}
            position={[
              -4.65 + (i % 4) * 1.58,
              0.052,
              2.13 + Math.floor(i / 4) * 2.29,
            ]}
            rotation-y={0.035 * Math.sin(i)}
          >
            <Rug design={design} width={1.49} length={2.07} />
          </group>
        ))}
        <group position={[-8.46, 0.068, 6.19]} rotation-y={0.642}>
          <Rug design={net} width={2.46} length={3.41} />
        </group>
        <pointLight
          position={[-2.85, 3.96, 3.86]}
          intensity={23.8}
          color="#ffd896"
          distance={7.35}
        />
        <pointLight
          position={[-6.78, 2.83, -1.72]}
          intensity={9.2}
          color="#ff6574"
          distance={5.83}
        />
        <Dust run={run} color="#ffcb70" span={21} count={460} high={6} />
      </group>
      {(showing || (stitching && !run.view.settings.reduced)) && (
        <FirstCarpet run={run} />
      )}
    </>
  )
}
