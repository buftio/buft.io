'use client'
import { useFirstFrame, dioramaDpr } from '../three/first-frame'

import { Canvas, useThree } from '@react-three/fiber'
import { memo, useEffect, useLayoutEffect, useMemo } from 'react'
import { Explosion } from './explosion'
import { Celebration } from './celebration'
import { Balls } from './balls'
import { Crowd } from './crowd'
import { Footballer } from './opponents'
import { Stadium } from './stadium'
import { Wall } from './wall'
import { grenadeHand } from './throw-pose'
import { Clay, Instanced, palette, type Item } from '../marketdata/models/clay'
import { CENTRE } from './football'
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
  const feeding = state.gate > 0 && state.arrivedAt === null
  const stadium = state.reduced || state.pitchLive || state.gate > 0
  const match = state.football ?? (stadium && !feeding ? CENTRE : null)
  const live = state.pitchLive && !state.paused
  const active = !state.reduced && state.outcome === 'playing'
  const shake = state.reduced ? 0 : state.shake * 1.6
  return (
    <group
      position={[
        Math.sin(state.clock * 97) * shake,
        Math.cos(state.clock * 83) * shake,
        0,
      ]}
    >
      <Terrain gate={state.gate} feeding={feeding} />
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
      <Balls orbs={state.balls} open={open} match={match} />
      {stadium && (
        <>
          <Stadium
            reaction={state.reaction}
            reduced={state.reduced}
            live={live}
          />
          <Crowd
            reaction={state.reaction}
            reduced={state.reduced}
            pokes={state.fanPokes}
            live={state.pitchLive}
          />
          <Footballer
            kit="striker"
            point={state.player}
            active={active}
            paused={state.paused}
          />
          <Footballer
            kit="defender"
            point={state.keeper}
            active={active}
            paused={state.paused}
          />
          <Trace points={state.trace} />
          {state.outcome === 'won' && <Celebration reduced={state.reduced} />}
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
      resize={{ offsetSize: true, scroll: false }}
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
