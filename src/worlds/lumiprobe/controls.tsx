'use client'

import type { CSSProperties, PointerEvent } from 'react'
import {
  ArrowRight,
  Check,
  Lightbulb,
  RotateCcw,
  Trash2,
  Undo2,
} from 'lucide-react'
import { FieldSketch } from './field-sketch'
import { challenges } from './challenges'
import type { Element, Molecule } from '../../lib/lab/molecule.ts'
import { DISH_HEIGHT, TRASH, standingBox, type View } from './projection'
import { keyStyle, panelStyle, propPoses } from './prop-placement'
import type { Lab } from './use-lab'
import type { BoardPlacement } from './prop-placement'

/*
 * Bench furniture as DOM. Every element here sits exactly over a clay object
 * drawn by bench.tsx; both take their pixel box from projection.ts. The DOM
 * carries the text, the hit target and the accessible name; the clay carries
 * the body. In the flat fallback the DOM also paints the body.
 */

type Box = { left: number; top: number; width: number; height: number }

function place(box: Box, minimum = 0): CSSProperties {
  return {
    left: box.left,
    top: box.top,
    width: Math.max(minimum, box.width),
    height: Math.max(minimum, box.height),
  }
}

function Formula({ formula }: { formula: string }) {
  if (!formula) return <>—</>
  return (
    <>
      {formula
        .split(/(\d+)/)
        .map((part, index) =>
          /^\d+$/.test(part) ? <sub key={index}>{part}</sub> : part,
        )}
    </>
  )
}

export function Dish({
  element,
  view,
  count,
  dim,
  onDown,
  onClick,
}: {
  element: Element
  view: View
  count: number
  dim: boolean
  onDown: (event: PointerEvent<HTMLButtonElement>) => void
  onClick: () => void
}) {
  const { layout } = view
  const carbon = element === 'C'
  const box = standingBox(
    layout.dishes[element],
    layout.dishRadius,
    DISH_HEIGHT + 0.5,
    view,
  )
  const left = count === 1 ? '1 bead left' : `${count} beads left`
  return (
    <button
      type="button"
      className={`lumi-dish ${carbon ? 'is-carbon' : 'is-oxygen'}${dim ? ' is-dim' : ''}`}
      style={place(box, 44)}
      onPointerDown={onDown}
      onClick={onClick}
      aria-label={`${carbon ? 'Carbon' : 'OH'} dish, ${left}. Press to add one to the selected atom, or drag a bead onto a carbon.`}
    >
      <i aria-hidden="true">{carbon ? 'C' : 'OH'}</i>
      <span aria-hidden="true">
        {carbon ? 'C' : 'OH'} ×{count}
      </span>
    </button>
  )
}

export function TrashButton({
  view,
  disabled,
  hot,
  onClick,
}: {
  view: View
  hot: boolean
  disabled: boolean
  onClick: () => void
}) {
  const box = standingBox(view.layout.trash, TRASH.radius, TRASH.height, view)
  return (
    <button
      type="button"
      data-lumi-trash
      disabled={disabled}
      className={`lumi-trash${hot ? ' is-hot' : ''}`}
      style={place(
        { ...box, width: box.width + 16, height: box.height + 8 },
        44,
      )}
      aria-label="Discard selected atom"
      onClick={onClick}
    >
      <Trash2 size={18} aria-hidden="true" />
    </button>
  )
}

export function Laptop({
  view,
  lab,
  message,
}: {
  view: View
  lab: Lab
  message: string
}) {
  const { layout } = view
  const [undoKey, resetKey] = layout.keys
  const show = lab.phase === 'intro'
  const [prefix, locant, suffix] = show ? (lab.name?.split(/([12])/) ?? []) : []
  const previous = locant === '2' ? '1' : '2'
  const available = lab.phase === 'building'
  const pose = propPoses(view).laptop
  return (
    <div className="lumi-laptop">
      <div
        className={`lumi-screen${lab.solved ? ' is-glowing' : ''}`}
        style={panelStyle(layout.screen, view, pose)}
      >
        <svg className="lumi-standby" aria-hidden="true" viewBox="0 0 100 70">
          {[0, 60, 120].map((a) => (
            <ellipse
              key={a}
              cx="50"
              cy="35"
              rx="34"
              ry="12"
              stroke="currentColor"
              strokeWidth="1.7"
              fill="none"
              transform={`rotate(${a} 50 35)`}
            />
          ))}
          <circle cx="50" cy="35" r="4" fill="#ffdc8a" />
          <circle
            className="lumi-electron"
            cx="50"
            cy="35"
            r="3"
            fill="#fff"
            transform="translate(-34)"
          />
        </svg>
        <p className="lumi-name" aria-live="polite">
          <span className="sr-only">IUPAC name</span>
          <strong key={show ? 'sample' : lab.name}>
            {locant ? (
              <>
                {prefix}
                <mark
                  key={locant}
                  data-from={lab.layoutRevision ? previous : undefined}
                >
                  <span>{locant}</span>
                </mark>
                {suffix}
              </>
            ) : (
              (lab.name ?? '…')
            )}
          </strong>
        </p>
        <dl className="lumi-facts">
          <div>
            <dt>SMILES</dt>
            <dd>{lab.smiles || '—'}</dd>
          </div>
          <div>
            <dt>Formula</dt>
            <dd>
              <Formula formula={lab.formula} />
            </dd>
          </div>
        </dl>
        <output className="lumi-message" aria-live="polite">
          {message}
        </output>
      </div>
      <button
        type="button"
        className="lumi-key"
        style={keyStyle(undoKey, view, pose)}
        onClick={lab.undo}
        disabled={!available || !lab.history.length}
      >
        <Undo2 size={12} aria-hidden="true" /> Undo
      </button>
      <button
        type="button"
        className="lumi-key"
        style={keyStyle(resetKey, view, pose)}
        disabled={!available}
        onClick={lab.reset}
      >
        <RotateCcw size={12} aria-hidden="true" /> Reset
      </button>
    </div>
  )
}

function Recipe({ goal, built }: { goal: Molecule; built: Molecule }) {
  const counts = { C: 0, O: 0 }
  const present = { C: 0, O: 0 }
  for (const atom of built.atoms) present[atom.element]++
  const dots = goal.atoms.map(({ element, id }) => (
    <span
      key={id}
      data-oh={element === 'O' || undefined}
      data-filled={++counts[element] <= present[element] || undefined}
    >
      {element === 'C' ? 'C' : 'OH'}
    </span>
  ))
  return (
    <>
      <div className="lumi-recipe" aria-hidden="true">
        {dots}
      </div>
      <span className="sr-only">
        Beads on the mat: {present.C} of {counts.C} carbons, {present.O} of{' '}
        {counts.O} OH groups.
      </span>
    </>
  )
}

export function Clipboard({
  view,
  lab,
  hint,
  onHint,
  onCompare,
  board,
}: {
  view: View
  lab: Lab
  hint: boolean
  onHint: () => void
  onCompare: () => void
  board: BoardPlacement
}) {
  const style = panelStyle(board.panel, view, board.pose)
  const challenge = lab.challenge
  if (!challenge)
    return (
      <section
        className="lumi-clipboard"
        style={style}
        aria-labelledby="lumi-clipboard-title"
      >
        <span className="lumi-eyebrow">Free build</span>
        <h2 id="lumi-clipboard-title">Your bench</h2>
        <p>Try a branch. Watch the name change on the laptop.</p>
        <div className="lumi-clipboard-actions">
          <button type="button" onClick={() => lab.chooseTask(0)}>
            <RotateCcw size={12} aria-hidden="true" /> Try it again
          </button>
        </div>
      </section>
    )
  const next = challenges[lab.nextTask]
  const done = lab.completed.includes(lab.task)
  const intro = lab.phase === 'intro'
  const complete = lab.phase === 'complete'
  if (intro) {
    const changed = lab.molecule.atoms[3].x === 0
    return (
      <section
        className="lumi-clipboard lumi-sample-paper"
        style={style}
        aria-labelledby="lumi-clipboard-title"
      >
        <span className="lumi-eyebrow">
          {changed ? 'New name' : 'Try it'}
          <FieldSketch />
        </span>
        <h2 id="lumi-clipboard-title">
          {changed ? 'propan-2-ol' : 'Move the red bead'}
        </h2>
        <p id="lumi-sample-note" aria-live="polite">
          {changed
            ? 'Same formula. OH moved to carbon\u00a02.'
            : 'Tap it or slide it to the ring. Watch the name change.'}
        </p>
        <div className="lumi-clipboard-actions">
          {changed ? (
            <button type="button" onClick={onCompare}>
              <RotateCcw size={12} aria-hidden="true" />
              Compare
            </button>
          ) : (
            <button
              type="button"
              className="is-primary lumi-board-primary"
              onClick={lab.start}
            >
              Puzzle 1 <ArrowRight size={14} aria-hidden="true" />
            </button>
          )}
          <button type="button" onClick={() => lab.chooseTask(-1)}>
            Free build
          </button>
        </div>
      </section>
    )
  }
  const text = complete
    ? challenge.discovery
    : hint
      ? challenge.hint
      : lab.molecule.atoms.length > challenge.goal.atoms.length
        ? 'Too many beads. Undo or use the bin.'
        : lab.molecule.atoms.length === challenge.goal.atoms.length &&
            !lab.solved
          ? 'Check the beads and their connections.'
          : challenge.prompt
  return (
    <section
      className={`lumi-clipboard${complete ? ' is-solved' : ''}`}
      style={style}
      aria-labelledby="lumi-clipboard-title"
    >
      <span className="lumi-eyebrow">
        Bottle {lab.task + 1} of {challenges.length}
        {done ? ' · made' : ''}
      </span>
      <h2 id="lumi-clipboard-title">
        {complete ? 'Made' : 'Make'} {challenge.target}
      </h2>
      {!complete && !hint && (
        <Recipe goal={challenge.goal} built={lab.molecule} />
      )}
      <p className={hint && !lab.solved ? 'is-hint' : ''} aria-live="polite">
        {complete && <Check size={12} aria-hidden="true" />}
        {text}
      </p>
      <div className="lumi-clipboard-actions">
        {!complete && (
          <button
            type="button"
            aria-pressed={hint}
            aria-label={hint ? 'Hide hint' : 'Show hint'}
            onClick={onHint}
          >
            <Lightbulb size={15} aria-hidden="true" />
            <span>Hint</span>
          </button>
        )}
        {complete && (
          <button
            type="button"
            className="is-primary lumi-board-primary"
            onClick={lab.next}
          >
            {next ? 'Next bottle' : 'Keep building'}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
        {(!complete || next) && (
          <button type="button" onClick={() => lab.chooseTask(-1)}>
            Free build
          </button>
        )}
      </div>
    </section>
  )
}
