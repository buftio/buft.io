'use client'
import { SetPiece } from '../../three/arrival'
import {
  useFirstFrame,
  DioramaResolution,
  useDioramaResolution,
} from '../../three/canvas/first-frame'

import { useThree } from '@react-three/fiber'
import { PreparedCanvas as Canvas } from '@/three/canvas/prepared-canvas'
import { useEffect, useLayoutEffect, useMemo } from 'react'
import { Workshop } from './workshop'
import { SkiJump } from './ski-jump'
import { Celebration } from './celebration'
import { Balls } from './balls'
import { Crowd } from './crowd'
import { Concourse } from './concourse'
import { Footballer, Squad } from './opponents'
import { Stadium } from './stadium'
import { Instanced, type Item } from '../../three/clay/primitives'
import { CENTRE } from './football'
import { WORLD_HEIGHT, WORLD_TOP, type Point, type SceneState } from './types'
import { at, Ground, Rails, Surroundings } from './stage'

function Rig() {
  const { get, size, invalidate } = useThree()
  useLayoutEffect(() => {
    const { camera } = get()
    camera.position.set(0, 135 - WORLD_TOP - WORLD_HEIGHT / 2, 300)
    camera.lookAt(0, 135 - WORLD_TOP - WORLD_HEIGHT / 2, 0)
    camera.zoom = Math.min(size.width / 100, size.height / WORLD_HEIGHT)
    camera.updateProjectionMatrix()
    invalidate()
  }, [get, size.width, size.height, invalidate])
  return null
}

function Ready({ onReady }: { onReady: () => void }) {
  useFirstFrame(onReady)
  return null
}

function Lights() {
  return (
    <>
      <ambientLight color="#ffedef" intensity={0.44} />
      <hemisphereLight args={['#f5efff', '#846186', 1.28]} />
      <directionalLight
        position={[32, 105, -86]}
        intensity={2.9}
        color="#ffc062"
      />
      <directionalLight
        position={[-70, 160, 220]}
        intensity={2.25}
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

type View = { state: SceneState; ramp: boolean; workshop: boolean }

function World({ state, ramp, workshop }: View) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => invalidate(), [state, ramp, workshop, invalidate])
  const open = state.jump === 'delivered'
  const feeding = open && state.arrivedAt === null
  const stadium = state.reduced || state.pitchLive || open
  const match = state.football ?? (stadium && !feeding ? CENTRE : null)
  const active = !state.reduced && state.outcome === 'playing'
  return (
    <group>
      <group visible={ramp}>
        <Ground />
        <Surroundings snow={state.snow} />
        <SkiJump state={state} />
      </group>
      <group visible={workshop}>
        <Workshop snow={state.snow} />
      </group>
      <Rails />
      <SetPiece from={[-17, 0, 0]} start={0.18} end={0.86}>
        <Squad captain={state.captain} />
      </SetPiece>
      <Balls
        orbs={state.balls}
        open={open}
        match={match}
        jumper={state.jumper}
        gilded={state.arrivedAt !== null}
      />
      {(stadium || state.pitchBuilt) && (
        <group visible={stadium}>
          <Stadium
            reaction={state.reaction}
            reduced={state.reduced}
            pitchLive={state.pitchLive}
            goalAt={state.goalAt}
            goalAge={state.goalAge}
          />
          <SetPiece from={[0, 14, 0]} start={0.04} end={0.76}>
            <Crowd
              reaction={state.reaction}
              reduced={state.reduced}
              pokes={state.fanPokes}
              live={state.pitchLive}
            />
          </SetPiece>
          <SetPiece from={[0, -18, 0]} start={0.1} end={0.85}>
            <Concourse
              live={state.pitchLive}
              snow={state.snow}
              reduced={state.reduced}
              reaction={state.reaction}
              pokes={state.fanPokes}
            />
          </SetPiece>
          <SetPiece from={[-17, -8, 0]} start={0.28} end={1}>
            <Footballer
              kit={state.captain}
              point={state.player}
              active={active}
              paused={state.paused}
            />
          </SetPiece>
          <SetPiece from={[18, 8, 0]} start={0.22} end={0.95}>
            <Footballer
              kit="defender"
              point={state.keeper}
              active={active}
              paused={state.paused}
            />
          </SetPiece>
          <Trace points={state.trace} />
          {state.outcome === 'won' && <Celebration reduced={state.reduced} />}
        </group>
      )}
    </group>
  )
}

export default function Scene({
  onReady,
  ...view
}: View & { onReady: () => void }) {
  const { gl, dpr, setDpr, measure } = useDioramaResolution()
  return (
    <Canvas
      gl={gl}
      orthographic
      shadows="percentage"
      frameloop="demand"
      resize={{ offsetSize: true, scroll: false }}
      camera={{ position: [0, 0, 300], zoom: 8, near: 1, far: 600 }}
      ref={measure}
      dpr={dpr}
    >
      <DioramaResolution set={setDpr} />
      <Rig />
      <Ready onReady={onReady} />
      <Lights />
      <World {...view} />
    </Canvas>
  )
}
