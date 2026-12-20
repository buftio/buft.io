import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { useRef } from 'react'
import { Cafe } from '../stage/cafe'
import { Pitch } from '../stage/pitch'
import { Customs } from '../stage/customs'
import { Port } from '../stage/port'
import { Desk } from '../stage/desk'
import { Ward } from '../stage/ward'
import { Glasshouse } from '../stage/lens'
import { Kingdom } from '../stage/kingdom'
import { Weavers } from '../stage/mill'
import { Shore } from '../stage/shore'
import { Crossing } from '../stage/crossing'
import { see, type Cue, type Take } from './take'
import { Lake, lakeCamera } from './lake'
import { Stadium, pitchCamera } from './stadium'
import { Glite, salonCamera, salon } from './glite'
import { Traveller } from '../stage/cast'
import { Pilgrim } from './pilgrim'
import { Toll, customsCamera, crossing } from './customs'
import { Harbour, portCamera } from './harbour'
import { Registry, officeCamera, nightWatch } from './office'
import { Nursery, wardCamera } from './infirmary'
import { Laboratory, optics } from './glasshouse'
import { battle, Siege, siegeCamera } from './siege'
import { pause, LastLamp, watchCamera } from './lantern'
import { steps, Tracks, trackCamera } from './tracks'
import { court, Revel, revelCamera } from './revel'
import { returnTrip, Voyage, tripCamera } from './sailing'
import { Dawnhold, royalCamera, ford } from './dawnhold'
import { Shuttle, loomCamera } from './loom'
import { Eye } from './eye'

const sets = [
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

export function block(t: Take) {
  if (t.notes.game) return t.block(t.notes.state ?? {})
  if (t.shot.chapter === 0) t.block({ view: { mode: 'intro', shot: 4 } })
  if (t.id === 'cloak')
    t.block({
      save: { pack: ['Paper lantern'] },
      view: { mode: 'intro', shot: 4 },
    })
  if (t.id === 'wick') t.block({ view: { beat: 'meet' } })
  if (t.shot.chapter === 1) salon(t)
  if (t.shot.chapter === 3) crossing(t)
  if (t.shot.chapter === 5) nightWatch(t)
  if (t.id === 'gaze' || t.id === 'bird')
    t.block({ save: { pack: ['Paper lantern'] } })
  if (t.shot.chapter === 8) ford(t)
  t.block(t.notes.state ?? {})
}
export function frame(t: Take) {
  if (t.notes.game) return t.look(see([2, 1.35, 8], [0, 1.1, 0], 32, 19))
  if (
    t.id === 'eye' ||
    t.id === 'nine' ||
    t.id === 'title' ||
    t.id === 'shut'
  ) {
    t.grade({ shadow: 0, exposure: 0.91, glow: 0.53, vignette: 0.55 })
    t.look(see([0, 0, 1], [0, 0, 0], 40, 0))
    return
  }
  if (t.id === 'iris') {
    t.run.since = 0.68 + t.p * 3.21
    t.grade({ flare: [0.5, 0.51, 3.45 * Math.exp(-t.s * 20)], glow: 1.02 })
    t.look(see([0, 0, 4], [0, 0, 0], 32, 6, 3.88))
    return
  }
  if (t.shot.chapter === 0) return lakeCamera(t)
  if (t.shot.chapter === 2) return pitchCamera(t)
  if (t.shot.chapter === 1) return salonCamera(t)
  if (t.shot.chapter === 3) return customsCamera(t)
  if (t.shot.chapter === 4) return portCamera(t)
  if (t.shot.chapter === 5) return officeCamera(t)
  if (t.shot.chapter === 6) return wardCamera(t)
  if (t.shot.chapter === 7) return optics(t)
  if (battle.includes(t.id)) return siegeCamera(t)
  if (pause.includes(t.id)) return watchCamera(t)
  if (steps.includes(t.id)) return trackCamera(t)
  if (t.id === 'shuttle') return loomCamera(t)
  if (court.includes(t.id)) return revelCamera(t)
  if (returnTrip.includes(t.id)) return tripCamera(t)
  if (t.shot.chapter === 8) return royalCamera(t)
  t.look(see([2, 1.35, 8], [0, 1.1, 0], 32, 19))
}
function Lamps({ take: t }: Cue) {
  const night = [0, 2].includes(t.run.view.save.chapter)
  const key = useRef<T.DirectionalLight>(null)
  const wash = useRef<T.HemisphereLight>(null)
  const rim = useRef<T.DirectionalLight>(null)
  useFrame(() => {
    if (!key.current || !wash.current || !rim.current) return
    key.current.intensity = t.dark ? 0.13 : night ? 1.8 : 3.15
    wash.current.intensity = t.dark ? 0.26 : night ? 0.42 : 0.75
    rim.current.intensity = t.dark ? 2.87 : night ? 2.6 : 2.15
  })
  return (
    <>
      <color attach="background" args={['#151631']} />
      <fogExp2 attach="fog" args={[night ? '#192849' : '#6c3846', 0.033]} />
      <hemisphereLight
        ref={wash}
        color={night ? '#a2bdf8' : '#ffead4'}
        groundColor="#915467"
      />
      <directionalLight
        ref={key}
        position={[6, 9, -8]}
        color={night ? '#98c7ff' : '#ffbf78'}
        castShadow
        shadow-mapSize-width={3072}
        shadow-mapSize-height={3072}
        shadow-bias={-0.00019}
        shadow-normalBias={0.01}
        shadow-camera-near={0.1}
        shadow-camera-far={38}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-radius={4}
      />
      <directionalLight
        ref={rim}
        color="#88b8ff"
        position={[-5, 3, night ? -6 : 4]}
      />
    </>
  )
}
function Stage({ take }: Cue) {
  const { run } = take
  const { hero, guest } = take.notes
  const Room = sets[run.view.save.chapter]
  return (
    <>
      <Room run={run} low={false} />
      {hero && (
        <group
          position={hero.at}
          rotation-y={hero.facing ?? 0}
          scale={hero.size ?? 1}
        >
          <Traveller run={run} stride={hero.stride} seated={hero.seated} />
        </group>
      )}
      {guest && <Pilgrim {...guest} />}
    </>
  )
}
function Venue({ take }: Cue) {
  const { id, run } = take
  if (take.shot.chapter === 0 && id !== 'iris') return <Lake take={take} />
  if (id === 'iris') return <Crossing run={run} />
  if (take.shot.chapter === 2) return <Stadium take={take} />
  if (take.shot.chapter === 1) return <Glite take={take} />
  if (take.shot.chapter === 3) return <Toll take={take} />
  if (take.shot.chapter === 4) return <Harbour take={take} />
  if (take.shot.chapter === 5) return <Registry take={take} />
  if (take.shot.chapter === 6) return <Nursery take={take} />
  if (take.shot.chapter === 7) return <Laboratory take={take} />
  if (battle.includes(id)) return <Siege take={take} />
  if (pause.includes(id)) return <LastLamp take={take} />
  if (steps.includes(id)) return <Tracks take={take} />
  if (id === 'shuttle') return <Shuttle take={take} />
  if (court.includes(id)) return <Revel take={take} />
  if (returnTrip.includes(id)) return <Voyage take={take} />
  if (take.shot.chapter === 8) return <Dawnhold take={take} />
  return <Stage take={take} />
}
export function Company({ take }: Cue) {
  if (take.notes.game)
    return (
      <>
        <Lamps take={take} />
        <Stage take={take} />
      </>
    )
  if (take.id === 'eye' || take.id === 'nine') return <Eye take={take} />
  if (take.id === 'title' || take.id === 'shut') return null
  return (
    <>
      <Lamps take={take} />
      <Venue take={take} />
    </>
  )
}
