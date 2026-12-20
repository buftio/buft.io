'use client'

import { useEffect, useId, useRef } from 'react'
import type { Molecule } from '../../lib/lab/molecule.ts'
import {
  atomWorld,
  BEAD_Y,
  project,
  radiusOf,
  type Fit,
  type View,
} from './projection'
import { playSparks } from './sparks'
import type { Celebration } from './use-lab'

function Laurel({ width }: { width: number }) {
  const gold = useId()
  return (
    <svg viewBox="0 0 44 124" width={width}>
      <defs>
        <linearGradient id={gold} x2="0.16" y2="1">
          <stop stopColor="#ffdf78" />
          <stop offset=".28" stopColor="#fff9d7" />
          <stop offset=".68" stopColor="#ffd267" />
          <stop offset="1" stopColor="#ffedb3" />
        </linearGradient>
      </defs>
      <g fill={`url(#${gold})`}>
        <path d="M24 0C26 11 27 13 36 15C27 17 26 19 24 30C22 19 21 17 12 15C21 13 22 11 24 0" />
        <path d="M42 121C6 98 8 59 19 33C10 63 11 96 44 119Z" />
        <path d="M14 54Q0 44 7 28Q17 38 14 54M14 62Q16 44 32 41Q29 55 14 62M13 76Q-1 69 1 51Q13 59 13 76M15 82Q12 65 27 59Q28 72 15 82M22 97Q6 95 5 77Q17 82 22 97M24 100Q16 85 29 77Q33 88 24 100M43 119Q24 124 16 106Q33 107 43 119M40 115Q28 107 37 94Q45 104 40 115" />
        <circle cx="37" cy="32" r="2.3" />
        <circle cx="10" cy="100" r="1.9" />
      </g>
    </svg>
  )
}

type Props = {
  event: NonNullable<Celebration>
  view: View
  fit: Fit
  molecule: Molecule
  reduced: boolean
}

export function Reaction({ event, view, fit, molecule, reduced }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { moleculeX, moleculeZ, safeWidth, safeDepth } = view.layout
  const center = project([moleculeX, BEAD_Y * fit.scale, moleculeZ], view)
  const extent = Math.max(
    ...molecule.atoms.map((atom) => {
      const x = atomWorld(atom, fit)[0]
      return (
        Math.abs(x - moleculeX) +
        (atom.element === 'O' ? 0.64 : radiusOf(atom.element)) * fit.scale
      )
    }),
  )
  const room = safeWidth / 2 - extent
  const width = Math.min(0.77, safeDepth * 0.21, room * 0.85) * view.unit
  const spread =
    Math.min(safeWidth, 2 * Math.max(2.12, extent + 1.15)) * view.unit

  useEffect(() => {
    if (!reduced && canvas.current)
      return playSparks(canvas.current, event, view, fit)
  }, [event, view, fit, reduced])

  return (
    <div className="lumi-reaction" aria-hidden="true">
      <div className="lumi-laurels" style={{ ...center, width: spread }}>
        <Laurel width={width} />
        <Laurel width={width} />
      </div>
      {!reduced && <canvas ref={canvas} width={0} height={0} />}
    </div>
  )
}
