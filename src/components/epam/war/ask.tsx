'use client'

import { Vector3 } from 'three'
import { Html } from '@react-three/drei'
import {
  Ban,
  Biohazard,
  Droplet,
  LampCeiling,
  LightbulbOff,
  Pickaxe,
  Sprout,
  type LucideIcon,
} from 'lucide-react'

export type Why = 'taken' | 'empty' | 'corrupt' | 'dark' | 'full' | 'poor'
export type Ask = {
  x: number
  y: number
  mine: boolean
  why: Why
  cost: number
  at: number
}

const ICONS: Record<Why, { icon: LucideIcon; text: string }> = {
  poor: { icon: Droplet, text: 'Not enough fat' },
  empty: { icon: Sprout, text: 'Build on tissue' },
  corrupt: { icon: Biohazard, text: 'Too close to corruption' },
  dark: { icon: LightbulbOff, text: 'Outside your light' },
  taken: { icon: Pickaxe, text: 'Already mined' },
  full: { icon: Ban, text: 'Lighthouse limit reached' },
}

export const isWhy = (made: string): made is Why => made in ICONS

const screen = new Vector3()
export function Question({ ask }: { ask: Ask }) {
  const { icon: Icon, text } = ICONS[ask.why]
  const label = ask.why === 'poor' ? `Needs ${ask.cost} fat` : text
  return (
    <Html
      position={[ask.x, -ask.y, 0]}
      calculatePosition={(obj, camera, size) => {
        const pos = screen.copy(obj.position).project(camera)
        return [
          Math.min(
            size.width - 90,
            Math.max(90, ((1 + pos.x) * size.width) / 2),
          ),
          Math.max(96, ((1 - pos.y) * size.height) / 2),
        ]
      }}
      center
      zIndexRange={[4, 4]}
      style={{ pointerEvents: 'none' }}
    >
      <output
        className="e-ask"
        data-why={ask.why}
        aria-label={label}
        title={label}
      >
        <Icon size={15} strokeWidth={2.4} aria-hidden />
        {label}
      </output>
    </Html>
  )
}

export function FirstBuild({
  x,
  y,
  cost,
  post,
  onBuild,
}: {
  x: number
  y: number
  cost: number
  post: boolean
  onBuild: () => void
}) {
  const Icon = post ? LampCeiling : Pickaxe
  const name = post ? 'Lighthouse' : 'Mine'
  return (
    <Html position={[x, -y, 0]} center zIndexRange={[2, 2]}>
      {post && <span className="e-post-site" aria-hidden />}
      <button
        type="button"
        className={post ? 'e-post' : 'e-mine'}
        onClick={onBuild}
        aria-label={`Build first ${name.toLowerCase()} for ${cost} fat`}
      >
        <Icon size={15} aria-hidden />
        {name} · {cost} fat
      </button>
    </Html>
  )
}
