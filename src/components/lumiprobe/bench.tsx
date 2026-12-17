'use client'
import { useFirstFrame } from '../three/first-frame'

import { PreparedCanvas } from '../three/prepared-canvas'
import { useFrame, useThree } from '@react-three/fiber'
import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import { Group, Quaternion, Vector3, MeshStandardMaterial } from 'three'
import { Clay, clay, geo } from '../marketdata/models/clay'
import type { Atom, Element, Molecule } from './molecule'
import {
  BEAD_Y,
  CAMERA_DISTANCE,
  PITCH,
  TARGET_Z,
  radiusOf,
  type View,
  type Fit,
} from './projection'
import { tones } from './palette'
import { Scenery } from './scenery'
import { Clipboard } from './furniture'
import type { Celebration } from './use-lab'
import { rebound } from './reaction-timing'
import type { BoardPlacement } from './prop-placement'

type Props = {
  view: View
  molecule: Molecule
  selected: number
  lift: number
  fit: Fit
  task: number
  completed: number[]
  solved: boolean
  celebration: Celebration
  overTrash: boolean
  supply: Record<Element, number>
  board: BoardPlacement
  reduced: boolean
  onReady: () => void
}

const UP = new Vector3(0, 1, 0)

function Camera({ view }: { view: View }) {
  const get = useThree((state) => state.get)
  const size = useThree((state) => state.size)
  useLayoutEffect(() => {
    const { camera, setDpr } = get()
    camera.position.set(
      0,
      Math.sin(PITCH) * CAMERA_DISTANCE,
      TARGET_Z + Math.cos(PITCH) * CAMERA_DISTANCE,
    )
    camera.lookAt(0, 0, TARGET_Z)
    camera.zoom = view.unit
    camera.updateProjectionMatrix()
    setDpr(Math.min(window.devicePixelRatio, 1.5))
  }, [get, size.width, size.height, view.unit])
  return null
}

function Ready({ onReady }: { onReady: () => void }) {
  useFirstFrame(onReady)
  return null
}

function Bond({ from, to }: { from: Atom; to: Atom }) {
  const pose = useMemo(() => {
    const a = new Vector3(from.x, BEAD_Y, from.y)
    const b = new Vector3(to.x, BEAD_Y, to.y)
    const direction = b.clone().sub(a)
    const length = direction.length()
    const quaternion = new Quaternion().setFromUnitVectors(
      UP,
      direction.normalize(),
    )
    return { position: a.add(b).multiplyScalar(0.5), quaternion, length }
  }, [from.x, from.y, to.x, to.y])
  return (
    <mesh
      geometry={geo.cylinder}
      material={clay(tones.bond)}
      position={pose.position}
      quaternion={pose.quaternion}
      scale={[0.2, pose.length, 0.2]}
      castShadow
      receiveShadow
      dispose={null}
    />
  )
}

const glass = {
  C: new MeshStandardMaterial({
    color: '#3e3649',
    roughness: 0.28,
    metalness: 0.1,
  }),
  O: new MeshStandardMaterial({
    color: '#ec573b',
    roughness: 0.24,
    metalness: 0.05,
  }),
}

function Bead({
  atom,
  lift,
  away,
  reduced,
}: {
  atom: Atom
  lift: number
  away: { x: number; y: number }
  reduced: boolean
}) {
  const radius = radiusOf(atom.element)
  const ref = useRef<Group>(null)
  const age = useRef(reduced ? Infinity : 0)
  useFrame(({ invalidate }, delta) => {
    if (!ref.current) return
    if (reduced) age.current = Infinity
    const t = Math.min(1, age.current / 0.16)
    ref.current.position.y = BEAD_Y + lift + (1 - t * t) * 0.08
    if (t < 1) {
      age.current += Math.min(delta, 0.05)
      invalidate()
    }
  })
  return (
    <group ref={ref} position={[atom.x, BEAD_Y + lift, atom.y]}>
      <mesh
        geometry={geo.smoothSphere}
        material={glass[atom.element]}
        scale={radius * 2}
        castShadow
        receiveShadow
        dispose={null}
      />
      {atom.element === 'O' && (
        <Clay
          shape="sphere"
          color={tones.hydrogen}
          size={0.4}
          position={[away.x * 0.44, 0.12, away.y * 0.44]}
        />
      )}
    </group>
  )
}

const MoleculeView = memo(function MoleculeView({
  molecule,
  selected,
  lift,
  fit,
  reduced,
  celebration,
}: Pick<
  Props,
  'molecule' | 'selected' | 'lift' | 'fit' | 'reduced' | 'celebration'
>) {
  const group = useRef<Group>(null)
  useFrame(({ invalidate }) => {
    if (!group.current) return
    const t =
      celebration && !reduced
        ? performance.now() - celebration.started
        : Infinity
    const hop = rebound(t - 80, 418) * 0.44 + rebound(t - 498, 176) * 0.078
    group.current.position.y = hop * fit.scale
    if (t < 674) invalidate()
  })
  const byId = new Map(molecule.atoms.map((atom) => [atom.id, atom]))
  const awayFrom = (atom: Atom) => {
    const bond = molecule.bonds.find((b) => b.includes(atom.id))
    const other = bond && byId.get(bond[0] === atom.id ? bond[1] : bond[0])
    if (!other) return { x: 1, y: 0 }
    const dx = atom.x - other.x
    const dy = atom.y - other.y
    const length = Math.hypot(dx, dy) || 1
    return { x: dx / length, y: dy / length }
  }
  const current = byId.get(selected)
  return (
    <group ref={group} position={[fit.x, 0, fit.z]} scale={fit.scale}>
      {molecule.bonds.map(([a, b]) => {
        const from = byId.get(a)
        const to = byId.get(b)
        return from && to ? (
          <Bond key={`${a}-${b}`} from={from} to={to} />
        ) : null
      })}
      {molecule.atoms.map((atom) => (
        <Bead
          key={atom.id}
          atom={atom}
          lift={atom.element === 'O' ? lift : 0}
          away={awayFrom(atom)}
          reduced={reduced}
        />
      ))}
      {current && (
        <mesh
          geometry={geo.torus}
          material={clay(tones.ring)}
          position={[current.x, 0.03, current.y]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[
            radiusOf(current.element) * 2.7,
            radiusOf(current.element) * 2.7,
            0.45,
          ]}
          receiveShadow
          dispose={null}
        />
      )}
    </group>
  )
})

function Stage(props: Props) {
  const { view } = props
  return (
    <>
      <Camera view={view} />
      <ambientLight color="#d3dfff" intensity={0.29} />
      <directionalLight
        position={[-7, 4, -6]}
        intensity={1.68}
        color="#98d8ff"
      />
      <hemisphereLight args={['#ffe8db', '#82578f', 1.05]} />
      <directionalLight
        position={[9, 14, 3]}
        intensity={2.6}
        color="#ffeace"
        castShadow
        shadow-mapSize={view.narrow ? [1024, 1024] : [1536, 1536]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-radius={3}
        shadow-intensity={0.79}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <Scenery
        view={view}
        task={props.task}
        completed={props.completed}
        solved={props.solved}
        celebration={props.celebration}
        overTrash={props.overTrash}
        carbon={props.supply.C}
        oxygen={props.supply.O}
        reduced={props.reduced}
      />
      <Clipboard placement={props.board} />
      <MoleculeView
        molecule={props.molecule}
        selected={props.selected}
        lift={props.lift}
        fit={props.fit}
        celebration={props.celebration}
        reduced={props.reduced}
      />
      <Ready onReady={props.onReady} />
    </>
  )
}

export default function Bench(props: Props) {
  return (
    <PreparedCanvas
      film="bench"
      orthographic
      shadows="percentage"
      frameloop="demand"
      resize={{ offsetSize: true, scroll: false }}
      camera={{ position: [0, 40, 40], zoom: 60, near: 0.1, far: 200 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
    >
      <Stage {...props} />
    </PreparedCanvas>
  )
}
