'use client'
import { useFirstFrame, dioramaDpr } from '../three/first-frame'

import { Canvas, useThree } from '@react-three/fiber'
import { memo, useEffect, useLayoutEffect, useMemo } from 'react'
import { Workshop } from './workshop'
import { SkiJump } from './ski-jump'
import { Celebration } from './celebration'
import { Balls } from './balls'
import { Crowd } from './crowd'
import { Footballer, Squad } from './opponents'
import { Stadium } from './stadium'
import { Instanced, type Item } from '../marketdata/models/clay'
import { CENTRE } from './football'
import { WORLD_HEIGHT, WORLD_TOP, type Point, type SceneState } from './types'
import { at, Ground, Rails, Surroundings } from './stage'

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

const Terrain = memo(function Terrain() {
  return (
    <>
      <Ground />

      <Rails />
    </>
  )
})
function World({ state }: { state: SceneState }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => invalidate(), [state, invalidate])
  const open = state.jump === 'delivered'
  const feeding = open && state.arrivedAt === null
  const stadium = state.reduced || state.pitchLive || open
  const match = state.football ?? (stadium && !feeding ? CENTRE : null)
  const active = !state.reduced && state.outcome === 'playing'
  return (
    <group>
      <Terrain />
      <Surroundings snow={state.snow} />
      <Workshop snow={state.snow} />
      <Squad captain={state.captain} />
      <SkiJump state={state} />
      <Balls
        orbs={state.balls}
        open={open}
        match={match}
        jumper={state.jumper}
        gilded={state.arrivedAt !== null}
      />
      {stadium && (
        <>
          <Stadium
            reaction={state.reaction}
            reduced={state.reduced}
            pitchLive={state.pitchLive}
            goalAt={state.goalAt}
            goalAge={state.goalAge}
          />
          <Crowd
            reaction={state.reaction}
            reduced={state.reduced}
            pokes={state.fanPokes}
            live={state.pitchLive}
          />
          <Footballer
            kit={state.captain}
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
