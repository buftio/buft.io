'use client'

import { SetPiece } from '../../three/arrival'
import { Sparkles } from '@react-three/drei'
import { Handoff } from '../../travel/flight/handoff'
import { useFrame, useThree } from '@react-three/fiber'
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from 'react'
import {
  AdditiveBlending,
  MathUtils,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Vector3,
  type Group,
  type Mesh,
  type PointLight,
  type ShaderMaterial,
} from 'three'
import { geo, Instanced, type Item } from '../../three/clay/primitives'
import { Protein } from './models/specimen'
import { aligned, distance, type Dock } from '../../lib/ward/dock.ts'
import { molecules, Projection } from './projection'
import { Flash } from './fx'
import { type Phase, type V3 } from './layout'

const POCKET: V3 = [0, 1.6, -2.68]
const GRAIL: V3 = [0, 3.7, -3.4]
const axis = [
  new Vector3(0.05, 0.7, -1),
  new Vector3(-0.65, 0.55, -0.8),
  new Vector3(0.65, 0.9, -0.5),
].map((v) => v.normalize())
const beam = new MeshBasicMaterial({
  color: '#ffd36b',
  transparent: true,
  opacity: 0.09,
  blending: AdditiveBlending,
  depthWrite: false,
})
export const gold = new MeshStandardMaterial({
  color: '#ffd36b',
  emissive: '#ffae00',
  emissiveIntensity: 0.2,
  metalness: 0.55,
  roughness: 0.25,
})
const candy = molecules.map(
  ({ color }) =>
    new MeshStandardMaterial({
      vertexColors: true,
      emissive: color,
      emissiveIntensity: 0.16,
      roughness: 0.38,
    }),
)

type Props = {
  dock: Dock
  reduced: boolean
  dragAngle: RefObject<number | null>
}

const floatAt = new Vector3(-1.29, 0, 1.53)
const seat = new Vector3(0, 0, 0.25)
const lampAngle = Math.atan2(floatAt.x, floatAt.z)
const lampMid = floatAt.clone().multiplyScalar(0.5)
const sockets = [-0.285, 0, 0.285].map(
  (x) => new Vector3(x, -0.85 + x * x * 0.5, 0.065),
)
const socketFinish = new MeshBasicMaterial({ toneMapped: false })
const pockets = [
  new Vector3(-0.4, 0.24, 0.18),
  new Vector3(0.4, 0.24, 0.18),
  new Vector3(0, -0.32, 0.18),
]

function Match({ dock, reduced, dragAngle }: Props) {
  const { round, sequence, bound, hint } = dock
  const index = sequence[round]
  const indicators = useMemo(
    () =>
      sockets.flatMap(({ x, y, z }, i): Item[] => [
        { position: [x, y, z], scale: 0.132, color: '#202341' },
        {
          position: [x, y, z + 0.035],
          scale: 0.097,
          color: i < round ? '#ffcd73' : '#516888',
        },
        {
          position: [x - 0.014, y + 0.018, z + 0.077],
          scale: 0.015,
          color: '#fff6ce',
        },
      ]),
    [round],
  )
  const reflection = useRef<PointLight>(null)
  const catchLight = useRef<Mesh>(null)
  const rotor = useRef<Group>(null)
  const body = useRef<Group>(null)
  const light = useRef<ShaderMaterial>(null)
  const angle = useRef(dock.angle)
  const since = useRef(0)
  const lock = useRef({ close: 0, park: 0 })
  const trial = useRef(0)
  const preview = useRef(0)
  const invalidate = useThree((s) => s.invalidate)
  const canvas = useThree((s) => s.gl.domElement)
  useLayoutEffect(() => {
    invalidate()
  }, [dock, invalidate])
  useEffect(() => {
    const wake = (event: Event) => {
      if (
        event.type === 'lostpointercapture' ||
        (event as PointerEvent).buttons
      )
        invalidate()
    }
    const frame = canvas.closest('figure')
    const events = ['pointermove', 'lostpointercapture']
    events.forEach((type) => frame?.addEventListener(type, wake))
    return () =>
      events.forEach((type) => frame?.removeEventListener(type, wake))
  }, [canvas, invalidate])
  useFrame(({ clock }, delta) => {
    const group = body.current
    if (!group || !rotor.current) return
    const dt = Math.min(0.06, delta)
    const watching =
      !reduced && !dock.moved && !hint && dragAngle.current === null
    trial.current = watching ? trial.current + dt : 2
    const t = trial.current
    const nudge =
      18 *
      (MathUtils.smootherstep(t, 0.62, 1.09) -
        MathUtils.smootherstep(t, 1.18, 1.84))
    preview.current = hint ? preview.current + delta : 0
    const show = hint && (reduced || preview.current < 1.25)
    const angleHeld = dragAngle.current
    const target =
      angleHeld !== null
        ? aligned(angleHeld)
          ? 0
          : angleHeld
        : show
          ? 0
          : dock.angle + nudge
    const gap = distance(target - angle.current)
    angle.current +=
      reduced || dragAngle.current !== null
        ? gap
        : gap * (1 - Math.exp(-dt * 18))
    rotor.current.quaternion.setFromAxisAngle(
      axis[round],
      MathUtils.degToRad(angle.current),
    )
    if (!bound) since.current = clock.elapsedTime
    const elapsed = bound && reduced ? 1 : clock.elapsedTime - since.current
    const pull = MathUtils.smootherstep(elapsed, 0.09, 0.51)
    const park = MathUtils.smootherstep(elapsed, 0.57, 0.92)
    lock.current.close = MathUtils.smootherstep(elapsed, 0.12, 0.3)
    lock.current.park = park
    const attraction =
      1 - MathUtils.smoothstep(Math.abs(distance(angle.current)), 0, 42)
    group.position
      .lerpVectors(floatAt, seat, pull + 0.1 * attraction * (1 - pull))
      .lerp(sockets[round], park)
    group.rotation.y = lampAngle * (1 - pull)
    group.scale.setScalar((0.78 + 0.22 * pull) * (1 - park))
    if (light.current) light.current.uniforms.fade.value = 1 - pull
    // Bounce the lock flash off the bezel as the fragment drops into place.
    // This also keeps the same number of lights when the gold halo appears.
    if (reflection.current) {
      reflection.current.position.copy(group.position)
      reflection.current.position.z += 0.58
      reflection.current.intensity = 0.22 * pull * (1 - park)
    }
    if (catchLight.current) {
      const seat = MathUtils.smoothstep(park, 0.4, 0.94)
      catchLight.current.visible = seat > 0
      catchLight.current.scale.setScalar(
        seat * (0.1 + 0.018 * Math.sin(Math.PI * seat)),
      )
    }
    if (!reduced && (bound || show || Math.abs(gap) > 0.05)) invalidate()
  }, -1)
  return (
    <>
      <group ref={body} position={floatAt}>
        <group ref={rotor} name="dock-rotor">
          <mesh geometry={molecules[index].geometry} material={candy[index]} />
        </group>
      </group>
      <mesh position={lampMid} rotation={[Math.PI / 2, lampAngle, 0, 'YXZ']}>
        <cylinderGeometry
          args={[0.48, 0.76, floatAt.length(), 32, 1, true, 0, Math.PI * 2]}
        />
        <shaderMaterial
          ref={light}
          uniforms={{ fade: { value: 1 } }}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          vertexShader={`varying vec2 beam;void main(){beam=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`varying vec2 beam;uniform float fade;void main(){
          float strength=sin(beam.y*3.14159);
          gl_FragColor=vec4(.45,.84,1.,fade*strength*(.06+.015*cos(beam.x*62.83)));
        }`}
        />
      </mesh>
      <Instanced
        shape="sphere"
        items={indicators}
        finish={socketFinish}
        castShadow={false}
        receiveShadow={false}
      />
      {bound && (
        <mesh
          ref={catchLight}
          position={[
            sockets[round].x,
            sockets[round].y,
            sockets[round].z + 0.035,
          ]}
          geometry={geo.sphere}
          visible={false}
        >
          <meshBasicMaterial color="#ffcd73" toneMapped={false} />
        </mesh>
      )}
      <Projection index={index} rotor={rotor} lock={lock} hint={hint} />
      {!reduced && (
        <pointLight
          ref={reflection}
          color="#ffcf6b"
          intensity={0}
          distance={2.6}
        />
      )}
      {bound && !reduced && (
        <Flash
          position={[sockets[round].x, sockets[round].y, 0.17]}
          since={since}
          at={0.78}
          size={0.37}
          life={0.15}
        />
      )}
    </>
  )
}
function Halo() {
  const ring = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    if (ring.current) ring.current.rotation.z = clock.elapsedTime * 0.4
  })
  return (
    <group>
      <mesh
        ref={ring}
        geometry={geo.torus}
        material={gold}
        position={[0, 0, -0.5]}
        scale={2.1}
      />
      <mesh
        geometry={geo.cone}
        material={beam}
        position={[0, 2.2, 0]}
        scale={[2.2, 5, 2.2]}
        rotation={[Math.PI, 0, 0]}
      />
      <Sparkles
        count={90}
        scale={[3.4, 3.4, 2.4]}
        size={6}
        speed={0.5}
        color="#ffd36b"
      />
      <Sparkles
        count={30}
        scale={[4.5, 4, 3]}
        size={9}
        speed={0.25}
        color="#ffffff"
      />
      <Flash size={2.4} life={0.9} />
      <pointLight color="#ffcf6b" intensity={6} distance={7} />
    </group>
  )
}

export function Docking({
  controls,
  dock,
  phase,
  reduced,
  dragAngle,
}: Props & { phase: Phase; controls: RefObject<HTMLFieldSetElement | null> }) {
  const molecule = useRef<Group>(null)
  const raised = phase !== 'dock'
  const grail = useRef(new Vector3(...GRAIL))
  const point = useMemo(() => new Vector3(), [])
  useFrame(({ clock, camera, size }, dt) => {
    const dial = controls.current
    if (dial && !raised) {
      camera.updateMatrixWorld()
      point.set(POCKET[0], POCKET[1] - 0.43, POCKET[2]).project(camera)
      const x = Math.round(((1 + point.x) * size.width) / 2)
      const y = Math.round(((1 - point.y) * size.height) / 2)
      point.set(POCKET[0] + 0.99, POCKET[1] - 0.43, POCKET[2]).project(camera)
      const diameter = Math.round((1 + point.x) * size.width - 2 * x)
      const transform = `translate(${x}px, ${y}px)`
      if (dial.style.transform !== transform)
        dial.style.setProperty('transform', transform)
      if (dial.style.width !== diameter + 'px')
        dial.style.setProperty('width', diameter + 'px')
    }
    const group = molecule.current
    if (!group || !raised) return
    const k = reduced ? 1 : 1 - Math.exp(-dt * 2.2)
    const t = clock.elapsedTime
    grail.current.y = GRAIL[1] + (reduced ? 0 : Math.sin(t * 1.4) * 0.08)
    group.position.lerp(grail.current, k)
    group.rotation.y = reduced ? 0 : Math.sin(t * 0.9) * 0.45
    group.scale.setScalar(MathUtils.lerp(group.scale.x, 1.55, k))
  })
  return (
    <>
      <Protein />
      {raised && (
        <group position={POCKET}>
          <mesh position-z={0.034}>
            <circleGeometry args={[0.83, 48]} />
            <meshBasicMaterial color="#122646" toneMapped={false} />
          </mesh>
          <mesh position-z={0.04}>
            <ringGeometry args={[0.68, 0.69, 48]} />
            <meshBasicMaterial color="#417995" toneMapped={false} />
          </mesh>
          {dock.sequence.map((id, i) => (
            <mesh
              key={id}
              geometry={molecules[id].geometry}
              material={candy[id]}
              position={[pockets[i].x * 0.84, pockets[i].y * 0.9, 0.11]}
              scale={0.35}
            />
          ))}
        </group>
      )}
      <group ref={molecule} position={POCKET}>
        <Handoff prop="telescope" />
        {!raised && (
          <SetPiece
            from={[0, 0, 1.07]}
            turn={[0, 0, 1.38]}
            start={0.33}
            end={1}
          >
            <Match
              key={dock.round}
              dock={dock}
              reduced={reduced}
              dragAngle={dragAngle}
            />
          </SetPiece>
        )}
        {raised &&
          dock.sequence.map((id, i) => (
            <mesh
              key={id}
              geometry={molecules[id].geometry}
              material={gold}
              position={pockets[i]}
              scale={0.46}
            />
          ))}
        {raised && (
          <mesh position-z={0.14} rotation-z={-Math.PI / 2} material={gold}>
            <torusGeometry args={[0.41, 0.029, 8, 3]} />
          </mesh>
        )}
      </group>
      {raised && !reduced && (
        <group position={GRAIL}>
          <Halo />
        </group>
      )}
    </>
  )
}
