'use client'

import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { Vector3 } from 'three'
import { isOpen, type Game } from './factory'
import { foreign, key, sites, toWorld, type Site } from './map'

function pad(x: number, y: number, h = 0.25) {
  const [a, b] = toWorld(x, y)
  return new Vector3(a, h, b)
}

function roof(site: Site) {
  const { x, y, w, h } = sites[site]
  return pad(x + (w - 1) / 2, y + (h - 1) / 2, 1.35)
}

const goods = { label: 'Shop', from: pad(2.15, 2), to: roof('shop') }
const coin = { label: 'Tax office', from: pad(5, 3), to: roof('tax') }
const paper = { ...coin, from: pad(3, 6) }
const press = { label: 'Belt factory', from: pad(6, 7), to: roof('workshop') }
const belt = { label: 'Extend belt', from: press.to, to: pad(3, 2) }
const bank = { label: 'Bank', to: roof('bank') }
const customs = { label: 'Customs', to: roof('booth') }
const rocket = { label: 'Rocket', to: roof('rocket') }
const rightGold = { ...press, from: pad(7, 6) }

type Delivery = { label: string; from?: Vector3; to: Vector3 }

function nextDelivery(g: Game): Delivery | undefined {
  if (!g.registered || g.launched) return
  const held = g.held?.item.kind
  if (held) {
    if (held === 'gray') return coin
    if (held === 'paper') return paper
    if (held === 'diamond') return rocket
    if (held === 'gold') return !g.built ? press : g.banks ? customs : bank
    if (foreign.includes(held) && !isOpen(g)) return customs
    return goods
  }
  if (g.built) return
  if (g.tiles) return belt
  if (g.piles.get(key(6, 7))?.length) return press
  if (g.piles.get(key(7, 6))?.length) return rightGold
  if (g.tax.until >= 0) return
  if (g.tax.gray >= 2) return paper
  return g.piles.get(key(5, 3))?.length ? coin : goods
}

const a = new Vector3()
const b = new Vector3()
export function DeliveryGuide({
  game,
  guide,
  reduced,
}: {
  game: RefObject<Game>
  guide: RefObject<HTMLDivElement | null>
  reduced: boolean
}) {
  const start = useRef<number | null>(null)
  const last = useRef({ x: -1, y: -1, dx: 0, dy: 0, narrow: false })
  useFrame(({ camera, size }) => {
    const el = guide.current
    const g = game.current
    if (!el || !g.registered) return
    start.current ??= g.time
    const hint = nextDelivery(g)
    if (!hint || (!reduced && g.time - start.current < 0.9)) {
      if (!el.hidden) el.setAttribute('hidden', '')
      return
    }
    camera.updateMatrixWorld()
    b.copy(hint.to).project(camera)
    const x = Math.round(((b.x + 1) * size.width) / 2)
    const y = Math.round(((1 - b.y) * size.height) / 2)
    const sign = el.lastElementChild as HTMLElement
    const path = el.firstElementChild as HTMLElement
    if (el.hidden) el.removeAttribute('hidden')
    if (sign.textContent !== hint.label) {
      sign.replaceChildren(hint.label)
      sign.toggleAttribute(
        'data-side',
        hint === coin || hint === paper || hint === belt,
      )
    }
    if (last.current.x !== x || last.current.y !== y) {
      el.style.setProperty('transform', `translate(${x}px,${y}px)`)
      last.current.x = x
      last.current.y = y
    }
    const hide = !!g.held || !hint.from
    if (path.hidden !== hide) path.toggleAttribute('hidden', hide)
    if (!hint.from || hide) return
    a.copy(hint.from).project(camera)
    const dx = x - Math.round(((a.x + 1) * size.width) / 2)
    const dy = y - Math.round(((1 - a.y) * size.height) / 2)
    const narrow = size.width < 700
    if (
      last.current.dx !== dx ||
      last.current.dy !== dy ||
      last.current.narrow !== narrow
    ) {
      path.style.setProperty(
        'transform',
        `translate(${-dx}px, ${-dy}px) rotate(${Math.atan2(dy, dx)}rad)`,
      )
      path.style.setProperty(
        'width',
        `${Math.max(0, Math.hypot(dx, dy) - (narrow ? 17 : 37))}px`,
      )
      last.current = { x, y, dx, dy, narrow }
    }
  })
  return null
}
