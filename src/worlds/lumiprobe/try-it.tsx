'use client'
import { ArrowRight } from 'lucide-react'
import { hasShortcutModifier } from '@/lib/keyboard'
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { atomWorld, project, type View } from './projection'
import { example, sampleFit, transfer } from './sample'
import type { Lab } from './use-lab'

type Grip = {
  id: number
  x: number
  from: number
  moved: boolean
  value: number
}

export function useSample(lab: Lab, view: View, reduced: boolean) {
  const active = lab.phase === 'intro'
  const middle = active && lab.molecule.atoms[3].x === 0
  const [moving, setMoving] = useState<number | null>(null)
  const frame = useRef(0)
  const hand = useRef<Grip | null>(null)
  const handled = useRef(false)
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      hand.current = null
    },
    [active],
  )
  if (!active && moving !== null) setMoving(null)
  const fit = sampleFit(view)
  const at = (m: boolean) => project(atomWorld(example(m).atoms[3], fit), view)
  const right = at(false),
    left = at(true)
  const progress = active ? (moving ?? Number(middle)) : 0
  const lift = 0.43 * 4 * progress * (1 - progress)
  const point = {
    left: right.left + (left.left - right.left) * progress,
    top:
      right.top +
      (left.top - right.top) * progress -
      (lift * view.unit * fit.scale) / Math.sqrt(2),
  }
  const target = middle ? right : left
  const span = Math.max(1, right.left - left.left)
  const diameter = Math.max(46, fit.scale * view.unit * 0.97)
  const land = (next: boolean, from = progress) => {
    cancelAnimationFrame(frame.current)
    const duration = reduced
      ? 0
      : 330 * Math.sqrt(Math.abs(Number(next) - from))
    const begin = performance.now()
    const animate = (time: number) => {
      const u = duration
        ? Math.min(1, Math.max(0, (time - begin) / duration))
        : 1
      if (u >= 1) {
        setMoving(null)
        if (next !== middle) lab.shift(next)
        return
      }
      const amount = u * u * (3 - 2 * u)
      setMoving(from + (Number(next) - from) * amount)
      frame.current = requestAnimationFrame(animate)
    }
    animate(begin)
  }
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || hand.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    cancelAnimationFrame(frame.current)
    hand.current = {
      id: e.pointerId,
      x: e.clientX,
      from: progress,
      moved: false,
      value: progress,
    }
  }
  const drag = (e: PointerEvent<HTMLButtonElement>) => {
    const g = hand.current
    if (!g || e.pointerId !== g.id) return
    const dx = e.clientX - g.x
    if (!g.moved && Math.abs(dx) < 4) return
    g.moved = true
    g.value = Math.min(1, Math.max(0, g.from - dx / span))
    setMoving(g.value)
  }
  const up = (e: PointerEvent<HTMLButtonElement>) => {
    const g = hand.current
    if (!g || e.pointerId !== g.id) return
    hand.current = null
    handled.current = true
    land(g.moved ? g.value > 0.5 : !middle, g.value)
  }
  const cancel = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerId !== hand.current?.id) return
    hand.current = null
    land(middle)
  }
  const activate = (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0 || !handled.current) land(!middle)
  }
  const arc = Math.min(28, span * 0.2)
  const midpoint = (left.left + right.left) / 2
  const top = (left.top + right.top) / 2 - arc
  const inset = Math.min(span * 0.46, diameter * 0.53)
  const slope = (right.top - left.top) / span
  const shifted = lab.layoutRevision > 0
  const scale = fit.scale * view.unit
  const side = view.width / 2 + (view.layout.safeWidth * view.unit) / 2
  const clearance = right.left + scale * 0.72 + 8
  const beside = side - clearance >= 58
  const room = side - (beside ? clearance : left.left + diameter / 2 + 10)
  const tagWidth = Math.min(156, Math.max(58, room), Math.max(92, span * 0.92))
  const tagLeft = Math.min(side - tagWidth / 2, clearance + tagWidth / 2 + 16)
  const slide =
    active && view.width > 1 ? (
      <div
        className="lumi-sample"
        data-middle={middle || undefined}
        onPointerDownCapture={() => {
          if (!hand.current) handled.current = false
        }}
      >
        <svg width={view.width} height={view.height} aria-hidden="true">
          {!middle && moving === null && span > diameter * 1.28 && (
            <path
              d={
                'M' +
                (right.left - inset) +
                ' ' +
                (right.top - inset * slope) +
                ' Q' +
                midpoint +
                ' ' +
                top +
                ' ' +
                (left.left + inset) +
                ' ' +
                (left.top + inset * slope)
              }
              strokeDasharray="3 6"
            />
          )}
          {shifted && moving === null ? (
            <g
              className="lumi-chalk"
              transform={`translate(${target.left} ${target.top}) rotate(${middle ? 48 : 0}) scale(${scale / 100})`}
            >
              <path d="M-18 -31 A36 36 0 1 0 18 -31 M-19 -31 A20 20 0 1 1 19 -31 M-9 36 V58 M9 36 V58" />
              <path d="M-34 17 Q-44 -12 -20 -33 M-10 32 Q17 41 31 16 M35 5 Q37 -13 28 -21" />
            </g>
          ) : (
            <circle cx={target.left} cy={target.top} r={diameter * 0.375} />
          )}
        </svg>
        {lab.molecule.atoms.slice(0, 3).map((atom, i) => (
          <span
            key={atom.id}
            aria-hidden="true"
            data-stamped={(shifted && i === (middle ? 1 : 2)) || undefined}
            data-lit={(moving === null && i === (middle ? 1 : 2)) || undefined}
            style={{
              ...project(atomWorld(atom, fit), view),
              fontSize: Math.max(
                11,
                Math.min(22, fit.scale * view.unit * 0.32),
              ),
            }}
          >
            {3 - i}
          </span>
        ))}
        {!middle && (
          <button
            type="button"
            className="lumi-destination"
            style={{ ...target, width: diameter, height: diameter }}
            onClick={activate}
            aria-label="Move OH to the middle"
            tabIndex={-1}
          />
        )}
        <button
          type="button"
          className="lumi-switch"
          aria-label="Move the red OH bead"
          aria-pressed={middle}
          aria-describedby="lumi-sample-note"
          style={{ ...point, width: diameter, height: diameter }}
          onPointerDown={down}
          onPointerMove={drag}
          onPointerUp={up}
          onPointerCancel={cancel}
          onLostPointerCapture={cancel}
          onClick={activate}
          onKeyDown={(e) => {
            if (hasShortcutModifier(e)) return
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
            e.preventDefault()
            e.stopPropagation()
            land(e.key === 'ArrowLeft')
          }}
        />
        {middle && moving === null && (
          <button
            type="button"
            className="lumi-next-tag lumi-board-primary"
            onClick={(e) => {
              // With reduced motion a touch can generate its click over the newly exposed tag.
              if (e.detail === 0 || !handled.current) lab.start()
            }}
            style={{
              left: tagLeft,
              top: beside ? right.top : right.top - scale * 0.55 - 30,
              width: tagWidth,
            }}
            aria-label="Start puzzle 1, make ethane"
          >
            {tagWidth > 116 ? 'Start puzzle 1' : 'Puzzle 1'}
            {tagWidth >= 82 && <ArrowRight size={16} aria-hidden="true" />}
          </button>
        )}
      </div>
    ) : null
  return {
    active,
    middle,
    progress,
    compare: () => land(false),
    slide,
    fit,
    lift,
    molecule: active && moving !== null ? transfer(progress) : lab.molecule,
  }
}
