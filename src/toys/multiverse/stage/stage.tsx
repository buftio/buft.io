'use client'

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import { LastLight } from './cast/last-light'
import { Blink } from './blink'
import { Crossing } from './crossing'
import { Acting, touch } from './cast/acting'
import { Director, cameraBeat } from './camera'
import { Party } from './cast'
import { Shut } from './wall'
import { Weavers } from './mill'
import { Kingdom } from './kingdom'
import { Glasshouse } from './lens'
import { Ward } from './ward'
import { Desk } from './desk'
import { Port } from './port'
import { Customs } from './customs'
import { Imprints } from './imprints'
import { Pitch } from './pitch'
import { Cafe } from './cafe'
import { Shore } from './shore'
import { rockModel, sittingModel } from '@/lib/models'
import { ease, mix, warmModel, type StageProps } from './craft'
import { Gaze } from './gaze'

const daySky = new T.Color('#ffe7d0'),
  nightSky = new T.Color('#9bbaff')
const daySun = new T.Color('#ffb567'),
  nightSun = new T.Color('#8cbfff')
function useActing(run: StageProps['run'], night: boolean, variable: boolean) {
  const acting = useMemo(() => new Acting(run), [run])
  const sky = useRef<T.HemisphereLight>(null)
  const sun = useRef<T.DirectionalLight>(null)
  const fill = useRef<T.DirectionalLight>(null)
  useFrame(() => {
    const cue = acting.step(run)
    if (run.view.mode !== 'play') return
    if (cue) {
      const lamp = cue === 'lamp'
      const [x, z] = run.hero.at
      cameraBeat(run, {
        at: [x, 1.04, z],
        distance: lamp
          ? Math.min(4.45, run.hero.distance * 0.78)
          : Math.min(7.9, run.hero.distance),
        seconds: lamp ? 1.87 : 1.54,
      })
    }
    const fade = variable ? ease(acting.spark, touch - 0.08, touch + 0.2) : 1
    const k = night ? fade : 1 - fade
    if (sky.current && sun.current && fill.current) {
      sky.current.color.lerpColors(daySky, nightSky, k)
      sky.current.intensity = mix(1.18, 0.65, k)
      sun.current.color.lerpColors(daySun, nightSun, k)
      sun.current.intensity = mix(3.64, 2.3, k)
      fill.current.intensity = mix(0.91, 0.54, k)
    }
  }, -6)
  return { acting, sky, sun, fill }
}
function Destination({ run }: StageProps) {
  const ref = useRef<T.Mesh>(null)
  useFrame(() => {
    const ring = ref.current
    if (!ring) return
    const route = run.hero.route
    const end = route[route.length - 1]
    ring.visible = !!end
    if (end) {
      ring.position.set(end[0], 0.068, end[1])
      ring.scale.setScalar(
        run.view.settings.reduced ? 1 : 1 + 0.2 * Math.sin(run.t * 6),
      )
    }
  })
  return (
    <mesh rotation-x={-Math.PI / 2} ref={ref}>
      <ringGeometry args={[0.192, 0.212, 42]} />
      <meshBasicMaterial color="#ffce74" transparent depthWrite={false} />
    </mesh>
  )
}
const worlds = [
  Shore,
  Cafe,
  Pitch,
  Customs,
  Port,
  Desk,
  Ward,
  Glasshouse,
  Kingdom,
  Weavers,
  Shore,
]
function World({ run, low }: StageProps & { low: boolean }) {
  const { mode, save } = run.view
  const playing = mode === 'play'
  const variable =
    save.chapter > 0 &&
    save.chapter !== 9 &&
    save.chapter !== 2 &&
    (save.chapter !== 6 || save.flags.includes('morning'))
  const night =
    ((mode === 'intro' || save.ending === 'watch') && run.view.shot >= 4) ||
    (save.ending === 'turns' && run.view.shot < 5) ||
    save.ending === 'wall' ||
    (playing &&
      ((!save.flame && save.chapter > 0 && save.chapter !== 9) ||
        save.chapter === 2 ||
        (save.chapter === 6 && !save.flags.includes('morning'))))
  const { acting, sky, sun, fill } = useActing(run, night, variable)
  if (mode === 'travel')
    return (
      <>
        <Director run={run} low={low} />
        <Crossing run={run} />
      </>
    )
  if (run.view.beat === 'twin' && run.view.shot < 3)
    return (
      <>
        <Director run={run} low={low} />
        <LastLight run={run} />
      </>
    )
  const Scene =
    save.ending === 'wall' && run.view.shot > 0
      ? run.view.shot === 1
        ? Cafe
        : Shut
      : worlds[save.chapter]
  return (
    <>
      <Director run={run} low={low} />
      <color attach="background" args={['#2d1c2f']} />
      <fogExp2
        attach="fog"
        args={[night ? '#233762' : '#aa5450', playing ? 0.034 : 0.022]}
      />
      <hemisphereLight
        ref={sky}
        color={night ? nightSky : daySky}
        groundColor="#9b5e79"
        intensity={night ? 0.65 : 1.18}
      />
      <directionalLight
        ref={sun}
        color={night ? nightSun : daySun}
        position={[6, 9, -8]}
        intensity={night ? 2.3 : 3.64}
        castShadow={!low}
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-bias={-0.00032}
        shadow-normalBias={0.032}
        shadow-camera-near={0.1}
        shadow-camera-far={42}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      <directionalLight
        ref={fill}
        color="#9abbff"
        position={[-5, 4, 3]}
        intensity={night ? 0.54 : 0.91}
      />
      <Scene run={run} low={low} />
      {(mode === 'intro' || save.ending === 'watch') && run.view.shot === 3 && (
        <Blink run={run} />
      )}
      {playing &&
        run.view.panel !== 'encounter' &&
        ![
          'meet',
          'hire',
          'child',
          'ring',
          'maw',
          'twin',
          'embrace',
          'loom',
          'cake',
          'kick',
          'return',
        ].includes(run.view.beat ?? '') && (
          <>
            <Party run={run} acting={acting} />
            <Imprints run={run} />
            <Destination run={run} />
          </>
        )}
    </>
  )
}
function Context({ run }: StageProps) {
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault()
      run.update({ flat: true, ready: true })
    }
    canvas.addEventListener('webglcontextlost', lost)
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [run, canvas])
  return null
}

export default function Stage({ run }: StageProps) {
  const { mode, shot } = run.view
  const eye = mode === 'title' || (mode === 'intro' && shot === 0)
  useEffect(() => {
    if (run.view.mode !== 'title') return
    warmModel(sittingModel)
    warmModel(rockModel)
    useLoader.preload(T.TextureLoader, '/valley.webp')
  }, [run])
  const quality = run.view.settings.quality
  const low =
    quality === 'low' ||
    (quality === 'auto' &&
      matchMedia('(max-width: 740px), (pointer: coarse)').matches)
  return (
    <div className="mv-floor">
      <Canvas
        frameloop={eye ? 'demand' : 'always'}
        onCreated={() => {
          if (run.view.mode === 'title') run.update({ load: 'scene' })
        }}
        shadows={low ? false : 'percentage'}
        dpr={low ? 1 : [1, 1.5]}
        flat
        gl={{
          alpha: false,
          antialias: false,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 2, 7], near: 0.04, far: 170, fov: 41 }}
      >
        <Context run={run} />
        <Suspense fallback={null}>
          {eye ? <Gaze run={run} /> : <World run={run} low={low} />}
        </Suspense>
      </Canvas>
    </div>
  )
}
