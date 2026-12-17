'use client'

import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { Vector3 } from 'three'
import { type Game } from './factory'
import { eachItem, heightOf } from './items'
import { key, sites, toWorld, type Kind } from './map'
import { nextJob } from './orders'

const goods: Partial<Record<Kind, string>> = {
  gray: 'silver coin',
  gold: 'gold coin',
  paper: 'tax form',
}
const origin = new Vector3()
const destination = new Vector3()

export function DeliveryGuide({
  game,
  guide,
  reduced,
}: {
  game: RefObject<Game>
  guide: RefObject<HTMLDivElement | null>
  reduced: boolean
}) {
  const last = useRef({
    x: -1,
    y: -1,
    dx: 0,
    dy: 0,
    narrow: false,
    id: '',
    since: 0,
  })
  useFrame(({ camera, size }) => {
    const el = guide.current
    if (!el) return
    const g = game.current
    const job = nextJob(g)
    if (!job) {
      if (!el.hidden) {
        el.setAttribute('hidden', '')
        el.removeAttribute('data-held')
        el.removeAttribute('data-link')
        last.current.id = ''
      }
      return
    }
    const was = last.current
    const path = el.children[0] as HTMLElement
    const sign = el.children[1] as HTMLElement
    const switcher = el.children[2] as HTMLButtonElement
    const link = 'route' in job
    const id = link
      ? job.route.id
      : job.item.id + ':' + job.site + ':' + Boolean(g.held)
    const tall = size.width / size.height < 0.8
    if (was.id !== id) {
      was.id = id
      was.since = g.time
      sign.replaceChildren(job.label)
      el.toggleAttribute('data-link', link)
      el.toggleAttribute('data-held', !!g.held)
      sign.toggleAttribute('data-side', !link && job.site === 'tax')
      switcher.setAttribute(
        'aria-label',
        link
          ? 'Build belt · ' + job.label
          : 'Deliver ' +
              (goods[job.item.kind] ?? job.item.kind) +
              ' to ' +
              job.label,
      )
      switcher.toggleAttribute('disabled', !!g.held)
    }
    const changed = g.time - was.since
    const help = !link && (!!g.held || changed > 2.8)
    if (help !== el.hasAttribute('data-hint'))
      el.toggleAttribute('data-hint', help)
    if (link) {
      const route = job.route
      const i = route.path.findIndex(([x, y]) => !g.belts.has(key(x, y)))
      const first = route.path[i]
      const next = route.path[i + 1]
      const second = next && !g.belts.has(key(next[0], next[1])) ? next : first
      const [x, z] = toWorld(
        (first[0] + second[0]) / 2,
        (first[1] + second[1]) / 2,
      )
      destination.set(x, 0.15, z)
    } else {
      const site = sites[job.site]
      const [x, z] = toWorld(
        site.x + (site.w - 1) / 2,
        site.y + (site.h - 1) / 2,
      )
      destination.set(x, job.site === 'booth' ? 1.02 : 1.27, z)
    }
    camera.updateMatrixWorld()
    destination.project(camera)
    const x = Math.round(((destination.x + 1) * size.width) / 2)
    const y = Math.round(((1 - destination.y) * size.height) / 2)
    if (el.hidden) el.removeAttribute('hidden')
    if (was.x !== x || was.y !== y) {
      el.style.setProperty('transform', 'translate(' + x + 'px,' + y + 'px)')
      was.x = x
      was.y = y
    }
    const hide = !!g.held || link
    if (path.hidden !== hide) path.toggleAttribute('hidden', hide)
    if (hide || link) return
    eachItem(
      g,
      reduced,
      null,
      ({ item, x, y, z }) => {
        if (item === job.item) origin.set(x, y + heightOf(item) * 0.5, z)
      },
      tall,
    )
    origin.project(camera)
    const dx = x - Math.round(((origin.x + 1) * size.width) / 2)
    const dy = y - Math.round(((1 - origin.y) * size.height) / 2)
    const narrow = size.width < 700
    if (was.dx !== dx || was.dy !== dy || was.narrow !== narrow) {
      path.style.setProperty(
        'transform',
        `translate(${-dx}px, ${-dy}px) rotate(${Math.atan2(dy, dx)}rad)`,
      )
      path.style.setProperty(
        'width',
        Math.max(0, Math.hypot(dx, dy) - (narrow ? 17 : 37)) + 'px',
      )
      was.dx = dx
      was.dy = dy
      was.narrow = narrow
    }
  })
  return null
}
