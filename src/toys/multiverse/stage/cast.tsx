'use client'

import { useMemo, useRef, useEffect } from 'react'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { sittingModel } from '@/lib/models'
import { keeperGeometry, wandGeometry } from '@/cameos/lamplighters/models'
import { WindowWorker } from '@/cameos/hiring/worker'
import { gingerCat } from '@/travel/flight/ginger'
import { half } from '@/three/clay/shaded/model'
import { has, owns, panes, type Point } from '../story/types'
import { lastFlame } from '../story/beats'
import {
  damp,
  ease,
  Figurine,
  finishClay,
  Halo,
  release,
  Shade,
  useModel,
  type StageProps,
} from './craft'

import { atWater } from './stone/wave'
import { joints } from './pose'
import { Lantern } from './cast/lantern'
import type { Acting } from './cast/acting'
import { Lamplighter } from './cast/lamplighters'

export { cage, Lantern } from './cast/lantern'
const hand = new T.Vector3()

type ActorProps = StageProps & {
  other?: boolean
  seated?: boolean
  tiny?: boolean
  stride?: number
  acting?: Acting
}
export function Traveller({
  run,
  other = false,
  seated = false,
  tiny = false,
  stride,
  acting,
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
        if (o instanceof T.SkinnedMesh) o.skeleton.dispose()
        if (o instanceof T.Mesh) o.material.dispose()
      })
    },
    [scene, mixer],
  )
  const arm = useRef<T.Group>(null)
  const walk = useRef(0)
  const glance = useRef(0)
  const holder = useRef<T.Group>(null)
  const save = run.view.save
  const burning =
    save.flame || (run.view.beat === 'twin' && run.view.shot === 0)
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
    const entry =
      other && run.view.beat === 'twin' && !run.view.settings.reduced
        ? run.beatTime - lastFlame.tracks
        : -1
    walk.current = damp(
      walk.current,
      entry >= 0
        ? ease(entry, 0, 1) - ease(entry, 1.69, 2.94)
        : stride || (!other && run.hero.walking)
          ? 1
          : 0,
      11,
      dt,
    )
    const phase =
      entry >= 0 ? entry * 4.36 : stride ? time * stride : run.hero.stride
    const focus = run.hero.toward ?? run.view.selected ?? run.hero.near
    const angle = focus
      ? Math.atan2(focus.at[0] - run.hero.at[0], focus.at[1] - run.hero.at[1]) -
        run.hero.face
      : 0
    const idle =
      Math.sin(time * 0.91) *
      (ease(Math.sin(time * 0.62), 0.45, 0.93) * 0.45 + 0.049)
    const look = focus
      ? T.MathUtils.clamp(
          Math.atan2(Math.sin(angle), Math.cos(angle)),
          -0.61,
          0.61,
        )
      : idle
    glance.current = damp(
      glance.current,
      acting && time ? acting.lift * 0.42 + look * (1 - acting.lift) : 0,
      7,
      dt,
    )
    rig.move(
      phase,
      walk.current,
      time,
      lit,
      run.view.beat === 'embrace'
        ? ease(run.view.settings.reduced ? 4 : run.beatTime, 0.83, 2.94)
        : 0,
      glance.current,
      acting,
    )
    if (lit && holder.current && arm.current) {
      if (acting) rig.grip.scale.setScalar(0.083)
      rig.grip.getWorldPosition(hand)
      holder.current.worldToLocal(hand)
      if (acting) {
        hand.y -= 0.031
        hand.z += 0.045
      }
      arm.current.position.copy(hand)
      arm.current.rotation.z =
        0.064 * Math.sin(time * 2.2) +
        0.09 * walk.current * Math.sin(phase - 0.31)
      arm.current.rotation.x = 0.19 * Math.sin(phase + 0.8) * walk.current
    }
  }, -2)
  return (
    <group ref={holder}>
      <primitive object={scene} />
      {lit && (
        <group ref={arm}>
          <Lantern
            on={burning}
            panes={panes(save)}
            run={run}
            acting={acting}
            tiny={tiny}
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
  acting,
}: StageProps & {
  id: string
  index: number
  places: { current: Point[] }
  acting: Acting
}) {
  const ref = useRef<T.Group>(null)
  const motion = useRef<T.Group>(null)
  const shadow = useRef<T.Group>(null)
  const person = id === 'aiko' || id === 'samuel'
  const pip = id === 'pip'
  const wick = id === 'wick'
  const cat = id === 'cat'
  const travel = useRef({ phase: 0, speed: 0, working: 0 })
  const arrived = useRef(false)
  const side = pip ? 1 : -1
  const point = useMemo(() => new T.Vector3(), [])
  useFrame((_, dt) => {
    const pace = travel.current
    const g = ref.current!,
      actor = motion.current!
    const { hero } = run
    if (run.view.save.chapter === 0 && atWater(run, id, g, dt)) return
    const [x, z] = places.current[index] ?? hero.at
    const { save, settings } = run.view
    const first = !arrived.current
    if (first) g.position.set(x, 0.036, z)
    arrived.current = true
    const dx = x - g.position.x,
      dz = z - g.position.z
    const gap = Math.hypot(dx, dz)
    const d = Math.min(dt, 0.07)
    const speed = pip ? 8.6 : wick ? 5.1 : cat ? 6.2 : 4.3
    const part = cat && gap < 0.37 ? 0 : 1 - Math.exp(-speed * d)
    const step = Math.min(gap * part, d * (pip ? 9.7 : 8.1))
    if (step > 0) {
      g.position.x += (dx * step) / gap
      g.position.z += (dz * step) / gap
    }
    pace.phase += step * (pip ? 6.55 : wick ? 7.4 : 4.7)
    const moving = step / Math.max(0.001, d)
    pace.speed = settings.reduced
      ? 0
      : damp(pace.speed, Math.min(1, moving * 0.54), 12, d)
    const lead = wick
      ? run.area.task.targets[0]
      : pip
        ? 'print-' + save.chapter
        : undefined
    const gaze =
      lead && !hero.walking && run.area.spots.find((o) => o.id === lead)?.at
    const target = gaze || hero.at
    const direction =
      step > 0.001 && gap > 0.34
        ? Math.atan2(dx, dz)
        : Math.atan2(target[0] - x, target[1] - z)
    const delta = direction - g.rotation.y
    g.rotation.y +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) *
      (first ? 1 : 1 - Math.exp(-d * (pip ? 15 : 8)))
    const t = settings.reduced ? 0 : run.t
    const k = (wick && save.flame) || (pip && !save.flame) ? acting.lift : 0
    pace.working = k
    const size = person ? 1.15 : cat ? 0.59 : 0.49
    actor.scale.setScalar(size * (1 - k * 0.33))
    actor.rotation.set(0, 0, 0)
    actor.position.set(0, 0, 0)
    if (k > 0) {
      const offset = side * (pip ? 0.53 : 0.61)
      const p = point
        .set(offset, pip ? -0.064 : -0.256, 0.073)
        .applyAxisAngle(T.Object3D.DEFAULT_UP, hero.yaw)
        .add(acting.lamp)
      actor.position.copy(g.worldToLocal(p)).multiplyScalar(k)
      actor.position.y += 0.28 * Math.sin(k * Math.PI)
      const face = hero.yaw - side * 0.94 - g.rotation.y
      actor.rotation.y = k * Math.atan2(Math.sin(face), Math.cos(face))
    } else if (!wick && !pip) {
      const bounce = pace.speed * Math.sin(pace.phase)
      actor.position.y =
        (cat ? 0.116 : 0.072) * Math.abs(bounce) +
        acting.win * (cat ? 0.185 : 0.069)
      actor.rotation.z = 0.085 * bounce + 0.093 * acting.miss
      actor.rotation.x =
        0.109 * pace.speed + acting.nod * 0.181 + 0.12 * acting.miss
      if (cat) actor.rotation.y = 0.28 * Math.sin(t * 1.71)
    }
    shadow.current!.position.set(actor.position.x, 0, actor.position.z)
    shadow.current!.scale.setScalar(1 - 0.78 * k)
  }, -1)
  return (
    <group ref={ref}>
      <group ref={shadow}>
        <Shade r={0.49} d={0.36} />
      </group>
      <group ref={motion}>
        {wick || pip ? (
          <Lamplighter run={run} acting={acting} pip={pip} travel={travel} />
        ) : cat ? (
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
export function Party({ run, acting }: StageProps & { acting: Acting }) {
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
    const relative = run.hero.yaw - (save.flame ? 0.86 : 0.39) - run.hero.face
    const turn = run.hero.walking
      ? 0
      : acting.lift * Math.atan2(Math.sin(relative), Math.cos(relative))
    const delta = run.hero.face + turn - figure.current.rotation.y
    figure.current.rotation.y +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 14)
  }, -3)
  return (
    <>
      <group ref={ref}>
        <Shade r={0.73} d={0.54} y={0.014} />
        <group ref={figure} scale={1.13}>
          <Traveller run={run} acting={acting} />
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
        <Companion
          key={id}
          run={run}
          id={id}
          index={i}
          places={places}
          acting={acting}
        />
      ))}
    </>
  )
}
