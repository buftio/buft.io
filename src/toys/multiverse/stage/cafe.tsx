'use client'

import * as T from 'three'
import { createPortal, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { cafeModel } from '@/lib/models'
import { Rug } from '@/carpet/rug'
import { initialDesign } from '@/carpet/design'
import { dressFriends } from '@/cameos/cafe/friends'
import { dressCafe, pullCord, teapotAndCoffee } from '@/cameos/cafe/patisserie'
import { shortcake } from '@/cameos/shortcake/shortcake'
import { details, mountDetails } from '@/three/clay/sculpture'
import { Steam } from '@/three/props/steam'
import {
  type Model,
  ivory,
  gold,
  ink,
  half,
  random,
} from '@/three/clay/shaded/model'
import { has, number, owns } from '../story/types'
import {
  damp,
  Dust,
  Figurine,
  Halo,
  SetPiece,
  Shade,
  tau,
  up,
  useModel,
  type StageProps,
} from './craft'
import { cable, Floor, Gate, Horizon, rubble } from './ground'
import { Dunes } from './cafe/dunes'
import { awning, Lights, Shop } from './cafe/shop'
import { Lesson } from './cafe/lesson'
import { Fringe, Lamp, usePull, type Pull } from './cafe/lamp'

function Salon({ run, time }: StageProps & { time?: Pull }) {
  const source = useModel(cafeModel)
  const { scene, mixer, shell, bulb } = useMemo(() => {
    const scene = clone(source.scene)
    const subtract =
      /^(Rug|Floor$|ArchBackdrop|ArchMoon|Skirting|ShelfBook|StackCup|LampLight|TableNotebook|Stool[AB](Seat|Leg|Foot)|Cup[AB])/
    const removed: T.Object3D[] = []
    scene.traverse((o) => {
      if (
        subtract.test(o.name) ||
        (/^(Tutor|Learner)(Head|ArmL|ArmR)$/.test(o.parent?.name ?? '') &&
          !o.name.startsWith('TutorAntenna'))
      )
        removed.push(o)
      if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true
    })
    removed.forEach((o) => o.removeFromParent())
    const room = scene.getObjectByName('Room')!
    const shell = new T.Group()
    for (const o of [...room.children])
      if (!['Table', 'StoolA', 'StoolB', 'Lamp'].includes(o.name)) shell.add(o)
    room.add(shell)
    const mixer = new T.AnimationMixer(scene)
    mixer.clipAction(source.animations[0]).play()
    return { scene, mixer, shell, bulb: scene.getObjectByName('LampBulb')! }
  }, [source])
  useEffect(() => {
    const detach = mountDetails(scene, [
      ...details(dressFriends),
      ...details((attach) => dressCafe(source.scene, attach), source.scene),
    ])
    return () => {
      detach()
      mixer.uncacheRoot(scene)
    }
  }, [source, scene, mixer])
  const s = run.view.save
  const phase = number(s, 'words') / 3
  const mount = useRef<T.Group>(null)
  useFrame((_, dt) => {
    const reduced = run.view.settings.reduced
    if (!reduced && s.ending !== 'wall' && (time || phase > 0))
      mixer.update(dt * 0.53)
    const group = mount.current
    if (!group) return
    const sunk = (phase - 1) * (time ? 1.16 : 2.35)
    shell.position.setY(reduced ? sunk : damp(shell.position.y, sunk, 3, dt))
    group.position.y = damp(
      group.position.y,
      -0.16 * (1 - phase),
      reduced ? 500 : 4,
      dt,
    )
  }, -2)
  return (
    <group position={[0, 0, -0.64]} scale={1.92}>
      <group ref={mount}>
        <primitive object={scene} />
        {time ? (
          <>
            {createPortal(
              <SetPiece
                build={awning}
                scale={1 / 1.92}
                position-z={0.64 / 1.92}
              />,
              shell,
            )}
            <Lesson run={run} scene={scene} time={time} />
            <Lamp run={run} time={time} bulb={bulb} />
          </>
        ) : (
          <>
            <Figurine build={pullCord} position={[1.83, 1.63, -1.3]} />
            {has(s, 'cafe') && (
              <>
                <pointLight
                  position={[1.58, 1.62, -1.09]}
                  intensity={20}
                  distance={8}
                  color="#ffaf55"
                />
                <Halo at={[1.65, 1.71, -1.32]} size={1.37} strength={0.78} />
              </>
            )}
            {phase === 1 && (
              <Figurine
                build={shortcake}
                position={[0, 0.79, 0.05]}
                scale={0.86}
              />
            )}
          </>
        )}
        {phase === 1 && (
          <Steam vents={teapotAndCoffee} paused={run.view.settings.reduced} />
        )}
      </group>
      {s.ending !== 'wall' && (
        <group position={[0, 0.049, 0]} rotation-y={0.28}>
          <Rug design={initialDesign} width={2.17} length={2.85} />
        </group>
      )}
      <Shade r={1.28} d={1.48} y={0.068} />
    </group>
  )
}
function cactus(m: Model) {
  m.drum('#287955', [0, 1.13, 0], 0.25, 2.15, undefined, 0.14, 0.237)
  m.oval('#4a9b5e', [0, 2.187, 0], [0.234, 0.251, 0.234])
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9,
      x = Math.sin(a) * 0.222,
      z = Math.cos(a) * 0.222
    m.rod(i % 2 ? '#58a554' : '#418350', [x, 0.04, z], [x, 2.16, z], 0.053)
    for (let j = 1; j < 6; j++)
      m.oval('#ecdb83', [x * 1.23, 0.34 * j, z * 1.23], [0.023, 0.027, 0.021])
  }
  for (const s of [-1, 1]) {
    const x = s * 0.523,
      y = s === 1 ? 1.73 : 1.96
    m.oval('#34895c', [x * 0.5, y - 0.72, 0], [0.424, 0.159, 0.158])
    m.drum('#50995b', [x, y - 0.36, 0], 0.154, 0.75)
    m.oval('#5aa665', [x, y, 0], [0.154, 0.163, 0.154])
    for (let i = 0; i < 6; i++)
      m.oval(
        i % 2 ? '#e94b27' : '#cc2545',
        [x + 0.094 * Math.sin(i), y + 0.165, 0.094 * Math.cos(i)],
        [0.071, 0.121, 0.08],
        [Math.cos(i) * 0.56, 0, -Math.sin(i) * 0.6],
      )
    m.oval(gold, [x, y + 0.246, 0], [0.065, 0.068, 0.065])
  }
}
function well(m: Model) {
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 15; i++) {
      const a = ((i + j * 0.5) * tau) / 15
      m.box(
        ['#bb6848', '#ca8455', '#a6523c'][(i * 2 + j) % 3],
        [Math.sin(a) * 0.85, 0.14 + 0.268 * j, Math.cos(a) * 0.85],
        [0.378, 0.26, 0.34],
        [0, a, 0],
      )
    }
  }
  m.drum('#323644', [0, 0.72, 0], 0.76, 0.028)
  for (const s of [-1, 1]) {
    m.box('#844334', [s * 0.815, 1.56, 0], [0.184, 1.55, 0.239])
    m.box(
      s === 1 ? '#cf5037' : '#b64d3e',
      [s * 0.532, 2.6, 0],
      [1.41, 0.2, 1.624],
      [0, 0, -0.57 * s],
    )
    m.box('#6d3a2d', [s * 1.09, 2.19, 0], [0.16, 0.18, 1.742])
  }
  m.rod('#955039', [-1.23, 1.89, 0], [1.04, 1.89, 0], 0.112)
  for (let j = 0; j < 14; j++)
    m.ring(
      j % 3 ? '#db9d51' : '#ad2939',
      [j * 0.038 - 0.31, 1.89, 0],
      0.127,
      [0, half, 0],
      true,
    )
  m.rod(gold, [0.12, 1.89, 0.137], [0.12, 1.01, 0.137], 0.043)
  m.drum('#763e33', [0.18, 1.2, 0.337], 0.22, 0.365, undefined, 0.04, 0.264)
  m.ring('#edbb6b', [0.18, 1.36, 0.337], 0.26, up)
  m.ring(gold, [-1.23, 1.89, 0], 0.374, [0, half, 0])
}
function hills(m: Model, staged = false) {
  const rnd = random(219)
  const colors = ['#b95e40', '#cc784b', '#b46146', '#d48653', '#e99d62']
  for (let i = 0; i < 95; i++) {
    const a = i * 2.3999,
      r = 14 + rnd() * 19,
      x = r * Math.sin(a),
      z = r * Math.cos(a)
    const h = 1.3 + rnd() * (r > 20 ? 10 : 2.11)
    m.oval(
      colors[i % 5],
      [x, -h * 0.3, z],
      [3.1 + rnd() * 3.1, h, 2.95],
      [0.21, -a, 0.18],
    )
    if (i % 3 === 0) cairn(m, x, z, h * 2.03)
  }
  for (const s of [-1, 1]) {
    m.rod('#623636', [s * 7.47, -0.2, -6.55], [s * 7.47, 4.13, -6.55], 0.129)
    m.drum(gold, [s * 7.47, 4.27, -6.55], 0.237, 0.31, undefined, 0.24, 0.098)
    if (staged) {
      cable(m, [s * 7.47, 4.1, -6.55], [s * 2.81, 5.26, -5.05], 8, 0.81)
      cable(m, [s * 7.47, 4.1, -6.55], [s * 11.47, 3.57, 4.03], 11, 1.26)
    }
  }
  for (let i = 0; i < 32; i++) {
    const x = -8.45 + i * 0.547,
      z = -5.28 + 0.38 * Math.cos(i * 0.5)
    m.box(
      i % 2 ? '#ac573b' : '#b3593c',
      [x, 0.17, z],
      [0.525, 0.37, 0.427],
      [0.02, 0.07, 0.03],
    )
  }
  rubble(m, 327, 22.5, 17, ['#d89b63', '#f3bc79', '#a95e41', '#ba6446'])
  for (let k = 0; k < 95; k++) {
    const x = (rnd() - 0.5) * 23,
      z = (rnd() - 0.5) * 16.58
    if (Math.hypot(x, z) < 4.4) continue
    for (let j = 0; j < 5; j++)
      m.oval(
        j % 3 ? '#809258' : '#71783c',
        [x + 0.141 * Math.sin(j), 0.12, z + 0.143 * Math.cos(j)],
        [0.056, 0.12 + rnd() * 0.18, 0.066],
        [Math.cos(j) * 0.81, 0.01, -Math.sin(j) * 0.88],
      )
  }
}
function cairn(m: Model, x: number, z: number, h: number) {
  for (let j = 0; j < 6; j++)
    m.drum(
      ['#943f35', '#b55a49', '#8b453e'][j % 3],
      [x, (h * (j + 0.5)) / 6, z],
      (8 - j) * 0.287,
      h / 6 + 0.017,
      undefined,
      0.06,
      (7.38 - j) * 0.284,
      7,
    )
}
function backdrop(m: Model) {
  hills(m, true)
}
function inkSlip(m: Model) {
  m.box(ivory, [0, 0, 0], [0.51, 0.61, 0.029], [0, 0, -0.12])
  m.oval('#c34635', [0.115, -0.183, 0.026], [0.074, 0.061, 0.026])
  for (let i = 0; i < 6; i++)
    m.box(
      ink,
      [-0.04, 0.205 - 0.054 * i, 0.016],
      [i % 2 ? 0.265 : 0.32, 0.014, 0.012],
      [0, 0, -0.125],
    )
}
function Spoon(m: Model) {
  m.oval('#ccb99b', [0, 0.4, 0.457], [0.212, 0.093, 0.336], [-0.3, 0, 0], 0.72)
  m.rod('#c6a26b', [0.08, 0.25, -0.43], [0, 0.34, 0.33], 0.051, 0.74)
  m.drum('#ac5a3b', [0, 0.125, 0], 0.53, 0.25, undefined, 0.2, 0.47)
}
function sole(m: Model) {
  m.oval('#ffdfaf', [0.053, 0, 0], [0.09, 0.018, 0.07], undefined, 2)
  m.oval('#ffcf8c', [-0.086, 0, 0], [0.047, 0.016, 0.049], undefined, 2)
}
function Prints({ run }: StageProps) {
  const trail = useRef<T.Group>(null)
  const elapsed = useRef(0)
  useFrame((_, dt) => {
    elapsed.current += dt
    trail.current!.children.forEach((step, i) => {
      step.visible = run.view.settings.reduced || elapsed.current > i * 0.098
    })
  })
  return (
    <group ref={trail}>
      {Array.from({ length: 12 }, (_, i) => {
        const t = i / 12
        const z =
          0.25 + 1.61 * t + Math.cos(4 * t) * 0.42 + (i % 2 ? 0.12 : -0.12)
        return (
          <SetPiece
            key={i}
            build={sole}
            position={[1.55 + 4.27 * t, i < 3 ? 0.154 : 0.043, z]}
            rotation-y={-0.25}
          />
        )
      })}
    </group>
  )
}
function Slip({ run }: StageProps) {
  const slip = useRef<T.Group>(null)
  useFrame(() => {
    const t = run.view.settings.reduced ? 0 : run.t
    slip.current!.rotation.x =
      -0.21 + 0.19 * Math.cos(t * 6.2) + 0.07 * Math.sin(t * 13.4)
    slip.current!.rotation.z = 0.08 * Math.sin(t * 4.17)
  })
  return (
    <group ref={slip} position={[-6.68, 1.61, -2.305]} rotation-y={0.23}>
      <SetPiece build={inkSlip} position-y={-0.3} />
    </group>
  )
}
export function Cafe({ run, low }: StageProps & { low?: boolean }) {
  const save = run.view.save
  const live = low !== undefined && !save.ending
  const time = usePull(run)
  return (
    <>
      <Horizon />
      <Floor type="sand" color="#d99358" size={108} />
      <SetPiece build={live ? hills : backdrop} />
      <Salon run={run} time={live ? time : undefined} />
      {live && (
        <>
          <Shop run={run} />
          <Lights time={time} />
          <Dunes run={run} low={low} />
        </>
      )}
      <SetPiece build={well} position={[6.36, 0, 2.32]} rotation-y={-0.64}>
        {has(save, 'print') &&
          !owns(save, 'Rug thread') &&
          !has(save, 'cafe') && <Fringe run={run} />}
      </SetPiece>
      <Shade x={6.36} z={2.32} r={1.75} />
      {[
        [-6.75, -2.72, 1],
        [-8.08, -3.12, 0.58],
        [-5.7, -4.1, 0.66],
        [8.6, -1.4, 0.83],
        [8.5, 5.93, 1.22],
        [-9, 5.87, 1.26],
        [-8.4, 6.55, 0.7],
        [2.31, 7.7, 0.64],
      ].map(([x, z, s]) => (
        <group key={x} position={[x, 0, z]} scale={s}>
          <SetPiece build={cactus} />
          <Shade r={0.88} />
        </group>
      ))}
      {!owns(save, 'Order slip') && !has(save, 'word') && <Slip run={run} />}
      <SetPiece build={Spoon} position={[-7.46, 0, 2.33]} />
      {has(save, 'print') && !save.flame && !save.ending && (
        <Prints run={run} />
      )}
      <Gate at={[6.08, 0, -5.43]} open={has(save, 'cafe')} turn={-0.42} />
      <Dust run={run} span={27} color="#ffe5aa" high={6.7} />
    </>
  )
}
