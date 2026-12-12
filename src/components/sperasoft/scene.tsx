'use client'
import { useFirstFrame, dioramaDpr } from '../three/first-frame'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { Group } from 'three'
import { Explosion } from './explosion'
import { Celebration } from './celebration'
import { Balls } from './balls'
import { Crowd } from './crowd'
import { Base, Figure } from './figures'
import { Opponent } from './opponents'
import { Stadium } from './stadium'
import { Wall } from './wall'
import { grenadeHand } from './throw-pose'
import { Clay, Instanced, palette, type Item } from '../marketdata/models/clay'
import { BOOT } from './football'
import { WORLD_HEIGHT, WORLD_TOP, type Point, type SceneState } from './types'
import { at, Ground, Rails, Cage, Surroundings, Trooper } from './stage'

const grenadeColor = '#c77750'
function Rig() {
  const { get, size, setDpr, invalidate } = useThree()
  useLayoutEffect(() => {
    const { camera, gl } = get()
    camera.position.set(0, 135 - WORLD_TOP - WORLD_HEIGHT / 2, 300)
    camera.lookAt(0, 135 - WORLD_TOP - WORLD_HEIGHT / 2, 0)
    camera.zoom = Math.min(size.width / 100, size.height / WORLD_HEIGHT)
    camera.updateProjectionMatrix()
    setDpr(dioramaDpr(size.width, size.height, gl.capabilities.maxTextureSize))
    invalidate()
  }, [get, size.width, size.height, setDpr, invalidate])
  return null
}

function Ready({ onReady }: { onReady: () => void }) {
  useFirstFrame(onReady)
  return null
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.7} />
      <hemisphereLight args={['#fff4dc', '#7b9288', 1.1]} />
      <directionalLight
        position={[-70, 160, 220]}
        intensity={2.4}
        color="#fff1d7"
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={150}
        shadow-camera-bottom={-150}
        shadow-camera-near={1}
        shadow-camera-far={700}
        shadow-bias={-0.0003}
        shadow-normalBias={0.05}
        shadow-radius={4}
      />
    </>
  )
}

function Grenade({ point }: { point: Point }) {
  return (
    <group position={at(point, 1.2)}>
      <Clay shape="sphere" color={grenadeColor} size={2.4} />
      <Clay
        shape="torus"
        color={palette.ink}
        size={2.5}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <Clay
        shape="cylinder"
        color={palette.steel}
        size={[0.9, 0.8, 0.9]}
        position={[0, 1.4, 0]}
      />
    </group>
  )
}

function Aim({ points }: { points: Point[] }) {
  const items = useMemo<Item[]>(
    () =>
      points.map((p, i) => ({
        position: at(p, 1),
        scale: 1.1 - (i / Math.max(1, points.length)) * 0.7,
      })),
    [points],
  )
  return items.length ? (
    <Instanced shape="sphere" color="#3e4a3a" items={items} />
  ) : null
}

function Player({
  point,
  wiggle,
  lean,
}: {
  point: Point
  wiggle: boolean
  lean: boolean
}) {
  const kit = 'striker'
  const lastX = useRef(point.x)
  const body = useRef<Group>(null)
  const clock = useRef(0)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    if (wiggle || !body.current) return
    body.current.rotation.z = 0
    body.current.position.y = 0
    body.current.scale.set(1, 1, 1)
    invalidate()
  }, [wiggle, lean, invalidate])
  useFrame((_, delta) => {
    if (!body.current) return
    if (lean) {
      const dx = point.x - lastX.current
      lastX.current = point.x
      body.current.rotation.z +=
        (Math.max(-0.36, Math.min(0.36, -dx * 0.27)) -
          body.current.rotation.z) *
        Math.min(1, delta * 16)
      return
    }
    if (!wiggle) return
    clock.current += Math.min(delta, 0.05)
    const t = clock.current
    const beat = Math.sin(t * 5)
    body.current.rotation.z = beat * 0.09
    body.current.position.y = Math.max(0, Math.sin(t * 10)) * 0.24
    body.current.scale.set(1 + beat * 0.03, 1 - beat * 0.03, 1)
    invalidate()
  })
  return (
    <group position={at(point, -1.5)}>
      <Base kit={kit} diameter={BOOT * 2} />
      <group ref={body}>
        <Figure kit={kit} />
      </group>
    </group>
  )
}

function Trace({ points }: { points: Point[] }) {
  const items = useMemo<Item[]>(
    () =>
      points.map((p, i) => ({ position: at(p, -0.6), scale: 0.36 + i * 0.25 })),
    [points],
  )
  return items.length ? (
    <Instanced
      shape="sphere"
      color="#fff3bc"
      items={items}
      castShadow={false}
    />
  ) : null
}

function Outcome({ state }: { state: SceneState }) {
  if (
    state.outcome === 'won' ||
    (state.outcome === 'goal' && state.reaction === 'cheer')
  )
    return <Celebration reduced={state.reduced} />
  return null
}

const Terrain = memo(function Terrain({
  gate,
  feeding,
}: {
  gate: number
  feeding: boolean
}) {
  return (
    <>
      <Ground />
      <Surroundings />
      <Cage gate={gate} />
      <Rails feeding={feeding} />
    </>
  )
})

function World({ state }: { state: SceneState }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => invalidate(), [state, invalidate])
  const open = state.gate >= 1
  const holding =
    !state.grenade &&
    state.trooper.grounded &&
    !state.walking &&
    state.gate === 0 &&
    (state.cheerAt === null || state.clock - state.cheerAt > 0.7)
  const scored =
    (state.outcome === 'goal' || state.outcome === 'won') &&
    state.reaction === 'cheer'
  const shake = state.reduced ? 0 : state.shake * 1.6
  return (
    <group
      position={[
        Math.sin(state.clock * 97) * shake,
        Math.cos(state.clock * 83) * shake,
        0,
      ]}
    >
      <Terrain
        gate={state.gate}
        feeding={!state.football || (open && state.arrivedAt === null)}
      />
      <Trooper
        body={state.trooper}
        progress={state.throwProgress}
        strength={state.throwStrength}
        clock={state.clock}
        landedAt={state.landedAt}
        cheerAt={state.cheerAt}
        walking={state.walking}
        gate={state.gate}
      />
      <Wall
        bricks={state.wallBricks}
        broken={state.wallBroken}
        reduced={state.reduced}
        slow={state.collapse > 0}
      />

      {holding && (
        <Grenade
          point={grenadeHand(
            state.trooper,
            state.throwProgress,
            state.throwStrength,
          )}
        />
      )}
      {state.grenade && <Grenade point={state.grenade} />}
      <Aim points={state.aim} />
      {state.explosion && (
        <Explosion blast={state.explosion} reduced={state.reduced} />
      )}
      <Balls orbs={state.balls} open={open} match={state.football} />
      {(state.pitchLive || state.gate > 0) && (
        <>
          <Stadium bulge={scored} />
          <Crowd
            cheering={state.reaction === 'cheer'}
            slumping={state.reaction === 'slump'}
            reduced={state.reduced}
            pokes={state.fanPokes}
            live={state.pitchLive && !state.paused}
          />
          <Player
            point={state.player}
            lean={
              !state.reduced && !state.paused && state.outcome === 'playing'
            }
            wiggle={
              !state.reduced && state.pitchLive && state.outcome === 'setup'
            }
          />
          <Opponent
            point={state.keeper}
            celebrating={state.outcome === 'lost'}
            reduced={state.reduced}
            live={state.pitchLive && !state.paused}
          />
          <Trace points={state.trace} />
          <Outcome state={state} />
        </>
      )}
    </group>
  )
}

export default function Scene({
  state,
  onReady,
}: {
  state: SceneState
  onReady: () => void
}) {
  return (
    <Canvas
      orthographic
      shadows="percentage"
      frameloop="demand"
      resize={{ offsetSize: true, debounce: 0 }}
      camera={{ position: [0, 0, 300], zoom: 8, near: 1, far: 600 }}
      dpr={1}
      gl={{ alpha: true, antialias: true }}
    >
      <Rig />
      <Ready onReady={onReady} />
      <Lights />
      <World state={state} />
    </Canvas>
  )
}
