'use client'

import { useFrame } from '@react-three/fiber'
import { SceneCanvas as Canvas } from '@/components/three/scene-canvas'
import { DisplayFrames } from '@/components/three/ambient-frames'
import { X } from 'lucide-react'
import { useEffect, useRef, type RefObject } from 'react'
import { Box3, Vector3, type Group, type PerspectiveCamera } from 'three'
import { BANKS, FACTORY, TILES, GATE_TIME, ROCKET, type Game } from './factory'
import type { Look } from './input'
import type { Kind, Site } from './map'
import { Bank } from './models/bank'
import { Business } from './models/business'
import { Customs } from './models/customs'
import { itemGeometry } from './models/items'
import { itemMaterial } from './models/kit'
import { RocketSite } from './models/rocket'
import { Shop } from './models/shop'
import { TaxOffice } from './models/tax'
import { Workshop } from './models/workshop'

type Stage = 'plot' | 'factory' | 'launched'

const places: Record<Site, [string, string]> = {
  shop: [
    'Shop',
    'Sell local goods for silver coins. Imports bring in diamonds for the launch pad.',
  ],
  business: [
    'Your business',
    'The printer turns out a tax form every two seconds. Send it to the tax office with two silver coins.',
  ],
  tax: [
    'Tax office',
    'Two silver coins and one tax form earn a gold coin. Connect the banks to process payments three times faster.',
  ],
  bank: [
    'Bank',
    'Deposit ' +
      BANKS +
      ' gold to connect the banks. I built the API, client libraries and documentation that let customers of three banks pay taxes from their accounts.',
  ],
  booth: [
    'Customs',
    'One gold coin opens the gate for ' +
      GATE_TIME +
      ' seconds. I wrote the logging system that let QA investigate customs bugs without waiting for a developer.',
  ],
  rocket: ['', ''],
  workshop: [
    'Belt factory',
    'A gold coin buys ' +
      TILES +
      ' tiles. Drag them from here to lay a belt. Tap a tile to rotate it, or drag it back to return it.',
  ],
}

const rocket: Record<Stage, [string, string]> = {
  plot: [
    'Rocket site',
    'An empty pad with big plans. Five diamonds and it becomes a factory.',
  ],
  factory: [
    'Rocket factory',
    'Each delivery fills the tank a little higher. The rocket launches at ' +
      ROCKET +
      ' diamonds.',
  ],
  launched: [
    'Launch pad',
    'The rocket is gone. The diamonds never stopped coming, so now it rains them.',
  ],
}

const goods: Record<Kind, [string, string]> = {
  potato: ['Potato', 'Fresh off the farm. The shop pays one silver coin.'],
  tomato: [
    'Tomato',
    'Grown beside the tracks. Worth one silver coin at the shop.',
  ],
  bear: [
    'Teddy bear',
    'A locally sewn bear. Worth one silver coin at the shop.',
  ],
  van: [
    'Toy van',
    'A little delivery van from the local workshop. Worth one silver coin.',
  ],
  banana: ['Banana', 'Came across the border. Worth one diamond.'],
  grapes: ['Grapes', 'Imported by the bunch. Two diamonds.'],
  monkey: [
    'Monkey',
    'A plush import with a passport. Four diamonds, and the cashier’s favorite.',
  ],
  car: ['Toy car', 'The fanciest import. Eight diamonds.'],
  paper: [
    'Paperwork',
    'A tax form from the blue office. Send it with two silver coins to the red office.',
  ],
  gray: [
    'Silver coin',
    'The shop pays one for each local item. Take two and a tax form to the red office.',
  ],
  gold: [
    'Gold coin',
    'Use it for belt tiles, a bank deposit or a shipment through customs.',
  ],
  diamond: ['Diamond', 'What imports sell for. The rocket’s favorite food.'],
}

const box = new Box3()
const size = new Vector3()
const view = new Vector3(3, 2.4, 4).normalize()

function Turntable({
  reduced,
  margin,
  children,
}: {
  reduced: boolean
  margin: number
  children: React.ReactNode
}) {
  const group = useRef<Group>(null)
  const framed = useRef(0)
  useFrame(({ camera, invalidate }, dt) => {
    const g = group.current
    if (!g) return
    if (!reduced) g.rotation.y += Math.min(dt, 0.05) * 0.5
    if (framed.current++ > 3) return
    if (reduced) invalidate()
    box.setFromObject(g).getSize(size)
    const radius = Math.hypot(size.x, size.z) / 2
    const height = size.y
    const fov = ((camera as PerspectiveCamera).fov * Math.PI) / 180
    const reach = Math.hypot(radius, height / 2) * margin
    const middle = box.min.y + height / 2
    camera.position
      .copy(view)
      .multiplyScalar(reach / Math.sin(fov / 2))
      .setY(camera.position.y + middle)
    camera.lookAt(0, middle, 0)
  })
  return <group ref={group}>{children}</group>
}

function Model({
  game,
  look,
  stage,
}: {
  game: RefObject<Game>
  look: Look
  stage: Stage
}) {
  if ('item' in look)
    return (
      <mesh
        geometry={itemGeometry(look.item)}
        material={itemMaterial}
        castShadow
      />
    )
  const { site } = look
  if (site === 'shop') return <Shop game={game} />
  if (site === 'business') return <Business game={game} />
  if (site === 'tax')
    return <TaxOffice game={game} banks={game.current.banks} />
  if (site === 'bank')
    return <Bank game={game} connected={game.current.banks} />
  if (site === 'booth') return <Customs game={game} />
  if (site === 'workshop') return <Workshop game={game} />
  return <RocketSite game={game} stage={stage} />
}

export default function Inspect({
  game,
  look,
  reduced,
  onClose,
}: {
  game: RefObject<Game>
  look: Look
  reduced: boolean
  onClose: () => void
}) {
  const state = game.current
  const stage: Stage = state.launched
    ? 'launched'
    : state.rocket >= FACTORY
      ? 'factory'
      : 'plot'
  const [title, text] =
    'item' in look
      ? goods[look.item]
      : look.site === 'rocket'
        ? rocket[stage]
        : places[look.site]
  const ready = useRef(false)
  useEffect(() => {
    const timer = window.setTimeout(() => (ready.current = true), 400)
    return () => clearTimeout(timer)
  }, [])
  const dismiss = () => {
    if (ready.current) onClose()
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      onClose()
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onClose])
  return (
    <div className="k-inspect">
      <button
        className="k-inspect-back"
        aria-label="Close"
        onClick={dismiss}
        onContextMenu={(event) => {
          event.preventDefault()
          dismiss()
        }}
      />
      <dialog open aria-label={title}>
        <div className="k-inspect-view">
          <Canvas
            shadows="percentage"
            frameloop="demand"
            dpr={[1, 1.5]}
            resize={{ scroll: false, offsetSize: true, debounce: 0 }}
            camera={{ fov: 30, position: [3, 2.6, 4] }}
          >
            <hemisphereLight args={['#fff7ec', '#b9c4d8', 1.8]} />
            <directionalLight position={[4, 8, 5]} intensity={1.4} castShadow />
            <Turntable reduced={reduced} margin={'item' in look ? 1.3 : 1.05}>
              <Model game={game} look={look} stage={stage} />
            </Turntable>
            <DisplayFrames paused={reduced} />
          </Canvas>
        </div>
        <div className="k-inspect-text">
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
        <button
          className="k-inspect-close"
          aria-label="Close"
          autoFocus
          onClick={onClose}
        >
          <X size={16} />
        </button>
      </dialog>
    </div>
  )
}
