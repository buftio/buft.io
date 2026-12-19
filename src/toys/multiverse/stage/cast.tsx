'use client'

import { useMemo, useRef, useEffect } from 'react'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { sittingModel } from '@/lib/models'
import {
  keeperGeometry,
  pipGeometry,
  wandGeometry,
} from '@/cameos/lamplighters/models'
import { WindowWorker } from '@/cameos/hiring/worker'
import { gingerCat } from '@/travel/flight/ginger'
import {
  type Model,
  type XYZ,
  ink,
  gold,
  half,
} from '@/three/clay/shaded/model'
import { has, owns, panes, type Point } from '../story/types'
import {
  damp,
  ease,
  Drift,
  Figurine,
  finishClay,
  Halo,
  release,
  SetPiece,
  Shade,
  tau,
  useModel,
  type StageProps,
} from './craft'

const axis = new T.Vector3(1, 0, 0)
const hand = new T.Vector3()
const pointing = new T.Vector3(0, 1, 0)
function bend(bone: T.Object3D, dir: XYZ) {
  const parent = bone.parent!.getWorldQuaternion(new T.Quaternion()).invert()
  const old = pointing.clone().applyQuaternion(bone.quaternion)
  const next = new T.Vector3(...dir).normalize().applyQuaternion(parent)
  bone.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(old, next))
  const rest = bone.quaternion.clone()
  const hinge = axis.clone().applyQuaternion(parent)
  return (r: number) =>
    bone.quaternion.setFromAxisAngle(hinge, r).multiply(rest)
}
function joints(body: T.Object3D) {
  const limb = (key: string) => body.getObjectByName(key)!
  const hips = limb('Hips')
  const base = hips.position.clone()
  const limbs = [-1, 1].map((side) => {
    const k = side > 0 ? 'Left' : 'Right'
    const thigh = bend(limb(k + 'UpLeg'), [0.023 * side, -0.45, 0.075])
    const shin = bend(limb(k + 'Leg'), [-0.02 * side, -0.43, -0.09])
    bend(limb(k + 'Foot'), [0.025 * side, -0.027, 0.09])
    const upper = bend(limb(k + 'Arm'), [side * 0.098, -0.235, -0.012])
    const lower = bend(limb(k + 'ForeArm'), [side * 0.046, -0.215, 0.195])
    return { thigh, shin, upper, lower, side }
  })
  const head = limb('Head'),
    tilt = head.rotation.x
  return {
    grip: limb('LeftHand'),
    move(phase: number, walk: number, t: number, lit: boolean, hug: number) {
      hips.position.y =
        base.y +
        walk * (Math.sin(2 * phase - 0.9) * 2.45 + 1.4) +
        0.56 * Math.sin(t * 2.2)
      hips.position.x = base.x + walk * 2.7 * Math.cos(phase)
      head.rotation.x = tilt + 0.04 * Math.sin(t * 1.41) - 0.11
      for (const { side, thigh, shin, upper, lower } of limbs) {
        const swing = side * Math.sin(phase) * walk
        const knee = Math.max(0, side * Math.cos(phase)) * walk
        thigh(-swing * 0.53 - 0.18 * knee)
        shin(swing * 0.078 + 0.73 * knee)
        const hold = lit && side > 0
        upper(
          (hold ? -0.22 + 0.065 * swing : 0.33 * swing) -
            hug * (1.24 + side * 0.11),
        )
        lower((hold ? -0.69 + 0.049 * swing : 0.25 * swing) - hug * 0.048)
      }
    },
  }
}

function cage(m: Model) {
  const bronze = '#743c27'
  m.ring(bronze, [0, -0.08, 0], 0.094)
  m.drum(ink, [0, -0.168, 0], 0.205, 0.1, undefined, 0.45, 0.12, 9)
  m.drum(gold, [0, -0.201, 0], 0.186, 0.025, undefined, 0.55, 0.186, 9)
  m.drum(bronze, [0, -0.516, 0], 0.151, 0.083, undefined, 0.65, 0.2, 9)
  m.drum(gold, [0, -0.548, 0], 0.11, 0.032, undefined, 0.25, 0.15, 9)
  m.rod('#c43927', [0, -0.55, 0], [0, -0.75, 0], 0.023)
  m.drum('#cf3024', [0, -0.716, 0], 0.06, 0.154, undefined, 0.12, 0.024, 8)
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9,
      x = Math.sin(a) * 0.18,
      z = Math.cos(a) * 0.18
    m.rod(bronze, [x, -0.186, z], [x, -0.5, z], 0.014)
  }
}
export function Lantern({ on, panes = 0 }: { on: boolean; panes?: number }) {
  return (
    <group>
      <SetPiece build={cage} />
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.177, 0.177, 0.29, 9]} />
        <meshStandardMaterial
          color={on ? '#ffcf75' : '#906b56'}
          emissive={on ? '#ffad38' : '#3b2339'}
          emissiveIntensity={on ? 2.7 : 0.32}
        />
      </mesh>
      {Array.from({ length: panes }, (_, i) => (
        <mesh
          key={i}
          position={[
            Math.sin((tau * (i + 0.5)) / 9) * 0.183,
            -0.351,
            Math.cos((tau * (i + 0.5)) / 9) * 0.183,
          ]}
          rotation-y={(tau * (i + 0.5)) / 9}
        >
          <octahedronGeometry args={[0.047]} />
          <meshBasicMaterial color="#9ffff9" />
        </mesh>
      ))}
      {on && <Halo at={[0, -0.35, 0]} size={1.16} strength={0.85} />}
    </group>
  )
}

type ActorProps = StageProps & {
  other?: boolean
  seated?: boolean
  tiny?: boolean
  stride?: number
}
export function Traveller({
  run,
  other = false,
  seated = false,
  tiny = false,
  stride,
}: ActorProps) {
  const source = useModel(sittingModel)
  const { scene, mixer, rig } = useMemo(() => {
    const scene = clone(source.scene)
    scene.traverse((o) => {
      if (!(o instanceof T.Mesh)) return
      o.castShadow = true
      o.receiveShadow = true
      o.frustumCulled = false
      const material = (o.material as T.MeshStandardMaterial).clone()
      material.emissiveIntensity = other ? 0.003 : 0.095
      material.color.set(other ? '#31283e' : '#ffeddc')
      material.roughness = 0.72
      material.metalness = 0.15
      if (other) {
        material.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
            float edge=1.-max(0.,dot(normal,normalize(vViewPosition)));
            outgoingLight=outgoingLight*.21+vec3(.21,.48,.83)*pow(edge,2.5);
            #include <opaque_fragment>
          `,
          )
        }
      }
      o.material = material
    })
    if (seated) {
      const mixer = new T.AnimationMixer(scene)
      mixer.clipAction(source.animations[0]).play()
      mixer.update(0)
      return { scene, mixer }
    }
    return { scene, rig: joints(scene) }
  }, [other, seated, source])
  useEffect(
    () => () => {
      mixer?.uncacheRoot(scene)
      scene.traverse((o) => {
        if (o instanceof T.Mesh) o.material.dispose()
      })
    },
    [scene, mixer],
  )
  const arm = useRef<T.Group>(null)
  const walk = useRef(0)
  const holder = useRef<T.Group>(null)
  const save = run.view.save
  const lit =
    !save.ending &&
    !other &&
    !seated &&
    run.view.beat !== 'embrace' &&
    owns(save, 'Paper lantern')
  useFrame((_, dt) => {
    const time = run.view.settings.reduced ? 0 : run.t
    if (mixer && !run.view.settings.reduced)
      mixer.update(Math.min(0.05, dt) * 0.67)
    if (!rig) return
    walk.current = damp(
      walk.current,
      stride || (!other && run.hero.walking) ? 1 : 0,
      11,
      dt,
    )
    const phase = stride ? time * stride : run.hero.stride
    rig.move(
      phase,
      walk.current,
      time,
      lit,
      run.view.beat === 'embrace'
        ? ease(run.view.settings.reduced ? 4 : run.beatTime, 0.83, 2.94)
        : 0,
    )
    if (lit && holder.current && arm.current) {
      rig.grip.getWorldPosition(hand)
      holder.current.worldToLocal(hand)
      arm.current.position.copy(hand)
      arm.current.rotation.z = 0.064 * Math.sin(time * 2.2)
      arm.current.rotation.x = 0.19 * Math.sin(phase + 0.8) * walk.current
    }
  })
  return (
    <group ref={holder}>
      <primitive object={scene} />
      {lit && (
        <group ref={arm}>
          <Lantern on={save.flame} panes={panes(save)} />
          <pointLight
            color="#ff8326"
            intensity={tiny ? 0.032 : save.flame ? 5.5 : 0.1}
            distance={4.2}
            position={[0.12, -0.26, 0.15]}
          />
        </group>
      )}
    </group>
  )
}
export function Wick({ run, guiding }: StageProps & { guiding?: boolean }) {
  const wand = useRef<T.Group>(null)
  useFrame(() => {
    if (!wand.current) return
    const t = run.view.settings.reduced ? 0 : run.t
    const search =
      guiding && !run.hero.walking ? 0.55 + 0.45 * Math.cos(t * 1.29) : 0
    wand.current.rotation.set(
      search * 0.67,
      -search * 0.54,
      -0.34 + 0.17 * Math.sin(t * 1.62),
    )
  })
  return (
    <group>
      <Figurine build={keeperGeometry} />
      <group ref={wand} position={[0.51, 0.25, 0.22]} scale={0.57}>
        <Figurine build={wandGeometry} />
        <Halo at={[0, 3, 0]} size={1.33} strength={0.79} />
      </group>
    </group>
  )
}
export function Ginger({ run }: StageProps) {
  const { root, tick } = useMemo(() => {
    const root = new T.Group()
    return { root, tick: gingerCat(finishClay, root) }
  }, [])
  useFrame(() => tick(0, run.view.settings.reduced ? 0 : run.t))
  useEffect(() => () => release(root), [root])
  return (
    <group rotation-y={-0.93} position={[0, 0.45, 0.86]}>
      <primitive object={root} />
    </group>
  )
}
function Companion({
  run,
  id,
  index,
  places,
}: StageProps & { id: string; index: number; places: { current: Point[] } }) {
  const ref = useRef<T.Group>(null)
  const person = id === 'aiko' || id === 'samuel'
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const { hero } = run
    const [x, z] = places.current[index] ?? hero.at
    const v = Math.hypot(x - g.position.x, z - g.position.z)
    const step = v > 4 ? 1 : 1 - Math.exp(-dt * (4.6 - index * 0.25))
    g.position.x = mixPosition(g.position.x, x, step)
    g.position.z = mixPosition(g.position.z, z, step)
    const lead =
      id === 'wick'
        ? run.area.task.targets[0]
        : id === 'pip'
          ? 'print-' + run.view.save.chapter
          : undefined
    const gaze =
      lead && !hero.walking && run.area.spots.find((o) => o.id === lead)?.at
    const target = gaze || hero.at
    const direction =
      v > 0.35
        ? Math.atan2(x - g.position.x, z - g.position.z)
        : Math.atan2(target[0] - x, target[1] - z)
    const delta = direction - g.rotation.y
    g.rotation.y +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 10)
    if (!run.view.settings.reduced)
      g.position.y =
        0.035 +
        Math.abs(Math.sin(run.t * 10 + index)) * Math.min(0.12, v * 0.12)
  })
  return (
    <group ref={ref}>
      <Shade r={0.49} d={0.36} />
      <group scale={person ? 1.15 : id === 'cat' ? 0.59 : 0.49}>
        {id === 'wick' ? (
          <Wick run={run} guiding />
        ) : id === 'pip' ? (
          <Drift run={run} strength={0.03}>
            <Figurine build={pipGeometry} />
          </Drift>
        ) : id === 'cat' ? (
          <Ginger run={run} />
        ) : (
          <WindowWorker
            standing
            aiko={id === 'aiko'}
            reduced={run.view.settings.reduced}
          />
        )}
      </group>
    </group>
  )
}
const mixPosition = (now: number, target: number, part: number) =>
  now + (target - now) * part
export function Party({ run }: StageProps) {
  const ref = useRef<T.Group>(null)
  const figure = useRef<T.Group>(null)
  const places = useRef<Point[]>([])
  const last = useRef<Point | null>(null)
  const ground = useRef(run.hero.ground)
  const save = run.view.save
  const crew = has(save, 'joined')
    ? [
        'wick',
        'pip',
        ...['cat', 'aiko', 'samuel'].filter(
          (id) =>
            has(save, id) &&
            !(
              id === 'cat' &&
              save.chapter === 5 &&
              (!has(save, 'denial2') || save.flame)
            ),
        ),
      ]
    : []
  useFrame((_, dt) => {
    if (!ref.current || !figure.current) return
    if (
      last.current !== run.hero.at ||
      ground.current !== run.hero.ground ||
      places.current.length !== crew.length
    ) {
      places.current = run.hero.follow(crew.length)
      last.current = run.hero.at
      ground.current = run.hero.ground
    }
    ref.current.position.set(run.hero.at[0], 0.038, run.hero.at[1])
    const delta = run.hero.face - figure.current.rotation.y
    figure.current.rotation.y +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 14)
  }, -3)
  return (
    <>
      <group ref={ref}>
        <Shade r={0.73} d={0.54} y={0.014} />
        <group ref={figure} scale={1.13}>
          <Traveller run={run} />
        </group>
        <mesh rotation-x={-half} position-y={0.036}>
          <ringGeometry args={[0.535, 0.55, 56]} />
          <meshBasicMaterial
            color="#fbd191"
            transparent
            opacity={0.67}
            depthWrite={false}
          />
        </mesh>
      </group>
      {crew.map((id, i) => (
        <Companion key={id} run={run} id={id} index={i} places={places} />
      ))}
    </>
  )
}
