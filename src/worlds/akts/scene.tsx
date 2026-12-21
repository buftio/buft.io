'use client'

import { SetPiece } from '../../three/arrival'
import { Kickabout } from '../../cameos/kickabout/kickabout'
import type { PathPin } from '../../kit/pin'
import { Spinner } from './spinner'
import { Handoff } from '../../travel/flight/handoff'
import { CakeCart } from './cake-cart'
import { initialDesign } from '../../carpet/design'
import {
  DioramaResolution,
  useDioramaResolution,
} from '../../three/canvas/diorama-resolution'
import { Frames } from '../../three/canvas/frames'
import { useThree } from '@react-three/fiber'
import { PreparedCanvas } from '../../three/canvas/prepared-canvas'
import { useLayoutEffect, useMemo, useState, type RefObject } from 'react'
import { Vector3 } from 'three'
import { type Carpet, type RugDesign } from '../../carpet/design'
import { type Run, type WorkshopClock } from '../../carpet/workshop-state'
import { journeyLayout, GROUND_SINE } from './journey-layout'
import { type PartyLayout } from '../../carpet/party-layout'
import Journey from './journey'
import { PartyDecor } from './party-decor'
import { PartyGuest } from './party-guest'

type Props = {
  yarn: PathPin
  coffee: PathPin
  kids: PathPin
  design: RugDesign
  queue: Run[]
  guests: Carpet[]
  wide: PartyLayout
  narrow: PartyLayout
  clock: RefObject<WorkshopClock>
  marker: RefObject<HTMLSpanElement | null>
  route: RefObject<HTMLDivElement | null>
  party: RefObject<HTMLElement | null>
  controls: RefObject<Map<string, HTMLButtonElement>>
  reduced: boolean
  onFly: (id: string) => void
  onReady: () => void
}

const tilt = Math.atan2(30, 38) - Math.atan2(30, 44)

function Environment(props: Props) {
  const { camera, size } = useThree()
  const invalidate = useThree((store) => store.invalidate)
  const sample = props.guests.at(-1)?.design ?? initialDesign
  const busy = props.queue.length > 0
  useLayoutEffect(() => {
    invalidate()
  }, [props.design, props.queue, props.guests, props.reduced, invalidate])
  const [street, openStreet] = useState(false)
  const [crowd, welcome] = useState(false)
  useLayoutEffect(() => {
    const route = props.route.current
    const party = props.party.current
    if (!party || !route) return
    const view = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          openStreet(true)
          if (entry.target === party) welcome(true)
          view.unobserve(entry.target)
        }
      },
      { root: route.closest('dialog'), rootMargin: '480px 0px' },
    )
    for (const stop of route.querySelectorAll('#akts-storage, #akts-shop'))
      view.observe(stop)
    view.observe(party)
    return () => view.disconnect()
  }, [props.party, props.route])
  const [regions, setRegions] = useState({ width: 0, route: 0, party: 0 })
  const narrow = window.matchMedia('(max-width: 650px)').matches
  const [cartX, cartZ, cartScale] = narrow
    ? [2.68, 1.57, 0.88]
    : window.matchMedia('(max-width: 960px)').matches
      ? [2.32, 1.89, 0.79]
      : [2.57, 1.42, 0.85]
  const width = narrow ? 6.7 : 11
  // Frame the route inside the canvas, leaving room for the open mill and its shadows.
  const unit = (regions.width || size.width) / width
  const height = size.height / unit
  const party = narrow ? props.narrow : props.wide
  const partyScale = width / party.width
  const routeZ = (regions.route / 2 - size.height / 2) / unit / GROUND_SINE
  const partyZ =
    (regions.party +
      (party.height * regions.width) / party.width / 2 -
      size.height / 2) /
    unit /
    GROUND_SINE
  const route = useMemo(
    () => journeyLayout(width, regions.route / unit, narrow),
    [width, regions.route, unit, narrow],
  )
  const origin = useMemo(
    () =>
      new Vector3(...route.owner)
        .add(new Vector3(0, 0.045, routeZ - partyZ))
        .applyAxisAngle(new Vector3(1, 0, 0), -tilt)
        .divideScalar(partyScale)
        .add(new Vector3(0, 0, party.focus)),
    [route, routeZ, partyZ, partyScale, party.focus],
  )
  useLayoutEffect(() => {
    const route = props.route.current
    const party = props.party.current
    if (!route || !party) return
    // The first shader pass needs the mill and the street in the scene.
    const measure = () => {
      const width = route.offsetWidth
      const height = route.offsetHeight
      const top = party.offsetTop
      setRegions((last) =>
        last.width === width && last.route === height && last.party === top
          ? last
          : { width, route: height, party: top },
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(route)
    observer.observe(party)
    return () => observer.disconnect()
  }, [props.route, props.party])
  useLayoutEffect(() => {
    const distance = Math.max(100, height * 2)
    camera.position.set(0, 30, 44).normalize().multiplyScalar(distance)
    camera.lookAt(0, 0, 0)
    camera.zoom = unit
    camera.updateProjectionMatrix()
  }, [camera, unit, height, size.width, size.height])
  if (!regions.route) return null
  return (
    <>
      <Frames paused={props.reduced || busy} fps={24} />
      <ambientLight color="#f0dfef" intensity={0.29} />
      <hemisphereLight args={['#e3edff', '#ad7195', 1.27]} />
      <directionalLight position={[8, 6, -9]} color="#ffd099" intensity={1.8} />
      <directionalLight
        position={[-42, 50 + height, 18 + height]}
        intensity={3.1}
        color="#ffe5bf"
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-width * 2}
        shadow-camera-right={width * 2}
        shadow-camera-top={height}
        shadow-camera-bottom={-height}
        shadow-camera-far={300 + height * 4}
        shadow-bias={-0.0003}
        shadow-normalBias={0.035}
        shadow-radius={4}
      />
      <group position={[0, 0, routeZ]}>
        <group
          position={[
            route.mill[0] - (narrow ? 2.04 : 1.81),
            0,
            route.mill[2] + 2.43,
          ]}
          scale={narrow ? 0.86 : 0.945}
        >
          <SetPiece from={[-1.93, 0, 0.45]} start={0.18} end={0.88}>
            <Handoff prop={['cart', 'rug']} offset={[0, 0.64, 0.03]}>
              <Spinner
                link={props.yarn}
                paused={props.reduced}
                working={busy}
              />
            </Handoff>
          </SetPiece>
        </group>
        <group
          position={[route.mill[0] + cartX, 0, route.mill[2] - cartZ]}
          rotation={[0, -0.18, 0]}
          scale={cartScale}
        >
          <SetPiece from={[2.5, 0, 0]} start={0.27} end={1}>
            <CakeCart
              link={props.coffee}
              paused={props.reduced}
              design={sample}
            />
          </SetPiece>
        </group>
        <Journey
          street={street || busy}
          design={props.design}
          queue={props.queue}
          guestIds={props.guests.map((rug) => rug.id)}
          layout={route}
          narrow={narrow}
          clock={props.clock}
          marker={props.marker}
          reduced={props.reduced}
          paused={props.reduced}
          onReady={props.onReady}
        />
      </group>
      {(crowd || busy || props.guests.length > 0) && (
        <group
          position={[0, 0, partyZ]}
          rotation={[tilt, 0, 0]}
          scale={partyScale}
        >
          <group position={[0, 0, -party.focus]}>
            <PartyDecor layout={party} />
            <group position={[0, 0.03, 0.31]} scale={0.903}>
              <Kickabout
                design={sample}
                link={props.kids}
                paused={props.reduced}
              />
            </group>
            {props.guests.map((carpet, index) => (
              <PartyGuest
                key={carpet.id}
                carpet={carpet}
                index={index}
                place={party.places[index]}
                run={props.queue.find((run) => run.id === carpet.id)}
                clock={props.clock}
                origin={origin}
                originScale={1 / partyScale}
                originTilt={-tilt}
                partyTop={regions.party}
                marker={props.marker}
                focused={props.queue[0]?.id === carpet.id}
                paused={props.reduced}
                controls={props.controls}
                onFly={props.onFly}
              />
            ))}
          </group>
        </group>
      )}
    </>
  )
}

export default function WorkshopScene(props: Props) {
  const { gl, dpr, setDpr, measure } = useDioramaResolution()
  return (
    <PreparedCanvas
      gl={gl}
      frameloop={props.queue.length && !props.reduced ? 'always' : 'demand'}
      shadows="percentage"
      orthographic
      camera={{ position: [0, 100, 150], zoom: 70, near: 0.1, far: 2000 }}
      ref={measure}
      dpr={dpr}
    >
      <DioramaResolution set={setDpr} />
      <Environment {...props} />
    </PreparedCanvas>
  )
}
