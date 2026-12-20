'use client'

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef } from 'react'
import * as T from 'three'
import { Blink } from './blink'
import { Crossing } from './crossing'
import { Director } from './camera'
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
import { warmModel, type StageProps } from './craft'
import { Gaze } from './gaze'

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
  if (mode === 'travel')
    return (
      <>
        <Director run={run} low={low} />
        <Crossing run={run} />
      </>
    )
  const playing = mode === 'play'
  const Scene =
    save.ending === 'wall' && run.view.shot > 0
      ? run.view.shot === 1
        ? Cafe
        : Shut
      : worlds[save.chapter]
  const night =
    ((mode === 'intro' || save.ending === 'watch') && run.view.shot >= 4) ||
    (save.ending === 'turns' && run.view.shot < 5) ||
    save.ending === 'wall' ||
    (playing &&
      ((!save.flame && save.chapter > 0 && save.chapter !== 9) ||
        save.chapter === 2 ||
        (save.chapter === 6 && !save.flags.includes('morning'))))
  return (
    <>
      <Director run={run} low={low} />
      <color attach="background" args={['#2d1c2f']} />
      <fogExp2
        attach="fog"
        args={[night ? '#233762' : '#aa5450', playing ? 0.034 : 0.022]}
      />
      <hemisphereLight
        color={night ? '#9bbaff' : '#ffe7d0'}
        groundColor="#9b5e79"
        intensity={night ? 0.65 : 1.18}
      />
      <directionalLight
        color={night ? '#8cbfff' : '#ffb567'}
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
          'return',
        ].includes(run.view.beat ?? '') && (
          <>
            <Party run={run} />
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
