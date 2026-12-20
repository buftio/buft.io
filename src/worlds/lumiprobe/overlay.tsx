'use client'

import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { Check, LockKeyhole } from 'lucide-react'
import { challenges, isUnlocked } from './challenges'
import type { Molecule } from '../../lib/lab/molecule.ts'
import { recipes } from './palette'
import {
  atomWorld,
  capPoint,
  DISH_HEIGHT,
  labelWorld,
  project,
  radiusOf,
  shelfSpacing,
  standingBox,
  type Fit,
  type View,
} from './projection'
import { isEnd } from './use-drag'

type Props = {
  view: View
  fit: Fit
  molecule: Molecule
  lift: number
  selected: number
  dragging: number | null
  linking: number | null
  sockets: number[]
  hot: number | null
  task: number
  completed: number[]
  blocked: boolean
  onChoose: (index: number) => void
  onAtomDown: (id: number, event: PointerEvent<HTMLButtonElement>) => void
  onAtomClick: (id: number) => void
  onAtomKey: (id: number, event: KeyboardEvent<HTMLButtonElement>) => void
}

export const ATOM_HELP_ID = 'lumi-atom-help'

function FirstMove({
  view,
  target,
}: {
  view: View
  target: { left: number; top: number }
}) {
  const { dishes, dishRadius } = view.layout
  const dish = standingBox(dishes.C, dishRadius, DISH_HEIGHT + 0.5, view)
  const x = dish.left
  const y = dish.top - dish.height / 2 - 6
  const end = target.left - Math.max(34, view.unit * 0.78)
  if (end - x < 50 || target.top > y || (!view.narrow && view.height < 380))
    return null
  return (
    <svg
      className="lumi-first-move"
      aria-hidden="true"
      width={view.width}
      height={view.height}
    >
      <path
        d={`M${x} ${y} C${x + 10} ${y - 25}, ${end - (end - x) / 2} ${target.top}, ${end} ${target.top}`}
        strokeDasharray="4 6"
      />
      <path d={`M${end - 8} ${target.top - 6} l8 6 -8 6`} />
    </svg>
  )
}

function describeAtom(molecule: Molecule, id: number) {
  const index = molecule.atoms.findIndex((a) => a.id === id)
  const atom = molecule.atoms[index]
  if (!atom) return ''
  const kind = atom.element === 'C' ? 'Carbon' : 'OH group'
  const end =
    molecule.atoms.length > 1 && isEnd(molecule, id) ? ', end atom' : ''
  return `${kind} ${index + 1}${end}`
}

/* Bottle labels and atom hit targets, projected over the clay scene. */
export function Overlay({
  view,
  fit,
  molecule,
  lift,
  selected,
  dragging,
  linking,
  sockets,
  hot,
  task,
  completed,
  blocked,
  onChoose,
  onAtomDown,
  onAtomClick,
  onAtomKey,
}: Props) {
  if (!view.width) return null
  const at = new Map(
    molecule.atoms.map((atom) => {
      const world = atomWorld(atom, fit)
      if (atom.element === 'O') world[1] += lift * fit.scale
      return [atom.id, project(world, view)] as const
    }),
  )
  const labelWidth = Math.min(120, shelfSpacing(view) * view.unit - 8)
  const showNames = task >= 0 && labelWidth >= 108
  return (
    <div className="lumi-overlay">
      {!blocked &&
        !completed.length &&
        task === 0 &&
        molecule.atoms.length === 1 &&
        dragging === null &&
        !sockets.length && <FirstMove view={view} target={at.get(selected)!} />}
      <nav className="lumi-shelf" aria-label="Challenge bottles">
        {challenges.map((challenge, index) => {
          const point = project(labelWorld(index, view), view)
          const done = completed.includes(index)
          const locked = !isUnlocked(index, completed)
          return (
            <button
              key={challenge.target}
              type="button"
              className={`lumi-label${index === task ? ' is-current' : ''}${done ? ' is-done' : ''}${locked ? ' is-locked' : ''}`}
              style={
                {
                  left: point.left,
                  top: point.top,
                  width: showNames ? labelWidth : Math.min(64, labelWidth),
                  '--glass': recipes[index].base,
                  '--liquid': recipes[index].shoulder,
                  '--neck': `${point.top - capPoint(index, view).top}px`,
                } as CSSProperties
              }
              aria-current={index === task ? 'true' : undefined}
              aria-label={`Bottle 0${index + 1} ${challenge.target}${done ? ', made' : ''}${locked ? `, locked. Complete bottle ${index} first.` : ''}`}
              title={challenge.target}
              disabled={locked}
              onClick={() => onChoose(index)}
            >
              <span aria-hidden="true">
                {locked ? (
                  <LockKeyhole size={12} />
                ) : done ? (
                  <Check size={10} />
                ) : (
                  `0${index + 1}`
                )}
              </span>{' '}
              {showNames && <b>{challenge.target}</b>}
            </button>
          )
        })}
      </nav>
      <svg className="lumi-bonds" aria-hidden="true">
        {molecule.bonds.map(([a, b]) => {
          const from = at.get(a)
          const to = at.get(b)
          return from && to ? (
            <line
              key={`${a}-${b}`}
              x1={from.left}
              y1={from.top}
              x2={to.left}
              y2={to.top}
            />
          ) : null
        })}
      </svg>
      <div className="lumi-atoms" inert={blocked}>
        {molecule.atoms.map((atom) => {
          const point = at.get(atom.id)!
          const size = Math.max(
            44,
            radiusOf(atom.element) * 2 * fit.scale * view.unit * 1.3,
          )
          const classes = [
            'lumi-atom',
            atom.element === 'C' ? 'is-carbon' : 'is-oxygen',
            atom.id === selected && 'is-selected',
            sockets.includes(atom.id) && 'is-socket',
            hot === atom.id && 'is-hot',
            dragging === atom.id && 'is-dragging',
            linking === atom.id && 'is-linking',
            molecule.atoms.length > 1 && isEnd(molecule, atom.id) && 'is-end',
          ]
          return (
            <button
              key={atom.id}
              type="button"
              disabled={blocked}
              className={classes.filter(Boolean).join(' ')}
              style={{
                left: point.left,
                top: point.top,
                width: size,
                height: size,
              }}
              aria-pressed={atom.id === selected}
              aria-label={describeAtom(molecule, atom.id)}
              aria-describedby={ATOM_HELP_ID}
              onPointerDown={(event) => onAtomDown(atom.id, event)}
              onClick={() => onAtomClick(atom.id)}
              onKeyDown={(event) => onAtomKey(atom.id, event)}
            >
              <i aria-hidden="true">{atom.element === 'C' ? 'C' : 'OH'}</i>
            </button>
          )
        })}
      </div>
    </div>
  )
}
