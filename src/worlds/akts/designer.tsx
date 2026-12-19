'use client'

import { hasShortcutModifier } from '@/lib/keyboard'
import { useEffect, useRef, useState } from 'react'
import { Check, Pencil, Shuffle, Undo2 } from 'lucide-react'
import { useVisibleMotion } from '../../components/use-visible-motion'
import { twin, useStitches } from './stitches'
import { PriceTag } from './ticket'
import { MakeCarpetButton } from './make-carpet-button'
import { weavePreview } from './weave-preview'
import {
  COLS,
  ROWS,
  colorsFor,
  paintRug,
  palettes,
  patterns,
  patternPixels,
  type RugDesign,
} from '../../components/marketdata/design'

const ornaments = {
  medallion:
    'M10 0 14 4V6H16L20 10 16 14H14V16L10 20 6 16V14H4L0 10 4 6H6V4ZM10 5 5 10 10 15 15 10ZM10 8 12 10 10 12 8 10Z',
  diamonds:
    'M10 0 14 5 10 10 6 5ZM10 10 14 15 10 20 6 15ZM5 5 9 10 5 15 1 10ZM15 5 19 10 15 15 11 10Z',
  garden:
    'M9 20V17L3 15 1 11 6 12 9 15V10L5 8 4 3 8 5 10 0 12 5 16 3 15 8 11 10V15L14 12 19 11 17 15 11 17V20Z',
}

function RugPreview({
  design,
  animate,
}: {
  design: RugDesign
  animate: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const last = useRef(design)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const previous = last.current
    last.current = design
    if (animate && design !== previous) return weavePreview(ctx, design)
    paintRug(ctx, design, 270, 390)
  }, [design, animate])
  return (
    <canvas
      ref={canvas}
      width={270}
      height={390}
      className="rug-preview"
      aria-label="Your carpet design"
    />
  )
}

export function Designer({
  design,
  onDesign,
  onMake,
  ready,
  reduced,
}: {
  design: RugDesign
  onDesign: (design: RugDesign) => void
  onMake: (name: string) => void
  ready: boolean
  reduced: boolean
}) {
  const [ink, setInk] = useState(1)
  const [mirror, setMirror] = useState(true)
  const [drawing, setDrawing] = useState(false)
  const [name, setName] = useState('')
  const [cell, setCell] = useState(58)
  const grid = useRef<HTMLFieldSetElement>(null)
  const designer = useRef<HTMLDivElement>(null)
  useVisibleMotion(designer, !reduced && !drawing)
  const colors = colorsFor(design)
  const [hover, setHover] = useState<number | null>(null)
  const { paint, finish, undo, canUndo, clear } = useStitches(
    design,
    onDesign,
    ink,
    mirror,
  )
  const point = (x: number, y: number, down: boolean) => {
    const rect = grid.current?.getBoundingClientRect()
    if (
      !rect ||
      x < rect.left ||
      x >= rect.right ||
      y < rect.top ||
      y >= rect.bottom
    )
      return
    const col = Math.floor(((x - rect.left) / rect.width) * COLS)
    const row = Math.floor(((y - rect.top) / rect.height) * ROWS)
    const index = row * COLS + col
    setHover(index)
    if (down) paint(index)
  }
  return (
    <div className="carpet-designer" ref={designer}>
      <div className="designer-heading">
        <h2>Design a rug</h2>
        <svg
          className="designer-needle"
          viewBox="0 0 108 36"
          aria-hidden="true"
        >
          <path
            className="designer-thread"
            d="M1 18C17 18 38 32 35 15C32 -1 10 14 24 21Q33 26 49 18"
            fill="none"
            stroke={colors[design.palette === 'apricot' ? 2 : 1]}
            strokeLinecap="round"
            strokeWidth="2"
          />
          <g>
            <path
              fill="#ffdf9a"
              fillRule="evenodd"
              d="M92 8Q79 10 48 15C41 16 42 23 49 21Q81 12 92 8ZM46 19Q44 17 52 16Q56 17 46 19Z"
            />
            <path d="M55 15L90 8" stroke="#fff5dc" />
          </g>
        </svg>
      </div>
      <div className="designer-workbench">
        <div className="design-swatch">
          <RugPreview design={design} animate={!drawing && !reduced} />
          {!drawing && (
            <button
              type="button"
              className="draw-toggle rug-edit"
              aria-label="Draw your own"
              onClick={(event) => {
                clear()
                setHover(null)
                setDrawing(true)
                if (event.detail === 0)
                  requestAnimationFrame(() =>
                    grid.current
                      ?.querySelector<HTMLButtonElement>('button[tabindex="0"]')
                      ?.focus(),
                  )
              }}
            >
              <span>
                <Pencil size={14} /> Draw
              </span>
            </button>
          )}
          {drawing && (
            <fieldset
              className="rug-drawing"
              ref={grid}
              aria-label="Draw your carpet. Use arrow keys and Space to paint."
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return
                event.preventDefault()
                finish()
                if (event.target instanceof HTMLButtonElement)
                  event.target.focus({ preventScroll: true })
                event.currentTarget.setPointerCapture(event.pointerId)
                point(event.clientX, event.clientY, true)
              }}
              onPointerMove={(event) => {
                if (!event.isPrimary) return
                point(
                  event.clientX,
                  event.clientY,
                  event.currentTarget.hasPointerCapture(event.pointerId),
                )
              }}
              onPointerUp={finish}
              onPointerCancel={finish}
              onLostPointerCapture={finish}
              onPointerLeave={() => setHover(null)}
            >
              {design.pixels.map((color, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Row ${Math.floor(i / COLS) + 1}, column ${(i % COLS) + 1}, yarn ${color + 1}`}
                  tabIndex={cell === i ? 0 : -1}
                  data-needle={
                    hover === i ||
                    (hover !== null && mirror && twin(hover) === i) ||
                    undefined
                  }
                  style={{ backgroundColor: colors[color] }}
                  onFocus={() => setCell(i)}
                  onClick={(event) => {
                    if (event.detail === 0) {
                      paint(i)
                      finish()
                    }
                  }}
                  onKeyDown={(event) => {
                    if (
                      (event.metaKey || event.ctrlKey) &&
                      event.key.toLowerCase() === 'z'
                    ) {
                      event.preventDefault()
                      undo()
                    }
                    if (hasShortcutModifier(event)) return
                    const offset = {
                      ArrowLeft: -1,
                      ArrowRight: 1,
                      ArrowUp: -COLS,
                      ArrowDown: COLS,
                    }[event.key]
                    if (offset === undefined) return
                    event.preventDefault()
                    const next = Math.max(
                      0,
                      Math.min(COLS * ROWS - 1, i + offset),
                    )
                    grid.current?.querySelectorAll('button')[next]?.focus()
                  }}
                />
              ))}
            </fieldset>
          )}
        </div>
        <div className="designer-tools">
          <fieldset className="rug-palettes" aria-label="Carpet colors">
            {palettes.map((palette) => (
              <button
                key={palette.id}
                aria-label={palette.name}
                aria-pressed={design.palette === palette.id}
                onClick={() => onDesign({ ...design, palette: palette.id })}
              >
                {palette.colors.slice(0, 3).map((color) => (
                  <i key={color} style={{ backgroundColor: color }} />
                ))}
              </button>
            ))}
          </fieldset>
          {!drawing && (
            <fieldset className="rug-patterns" aria-label="Woven pattern">
              {patterns.map((pattern) => (
                <button
                  key={pattern.id}
                  aria-pressed={design.pattern === pattern.id}
                  onClick={() =>
                    onDesign({
                      ...design,
                      pattern: pattern.id,
                      pixels: patternPixels(pattern.id),
                    })
                  }
                >
                  <svg
                    viewBox="0 0 20 20"
                    width="17"
                    height="17"
                    aria-hidden="true"
                    fill="currentColor"
                  >
                    <path fillRule="evenodd" d={ornaments[pattern.id]} />
                  </svg>
                  {pattern.name}
                </button>
              ))}
            </fieldset>
          )}
          {drawing && (
            <button
              className="draw-toggle"
              onClick={(event) => {
                const root = event.currentTarget.closest('.carpet-designer')
                setDrawing(false)
                if (event.detail === 0)
                  requestAnimationFrame(() =>
                    root
                      ?.querySelector<HTMLButtonElement>('.rug-edit')
                      ?.focus(),
                  )
              }}
            >
              <Check size={16} /> Finish drawing
            </button>
          )}
          {drawing && (
            <div className="rug-brushes">
              <fieldset aria-label="Drawing yarn">
                {colors.map((color, i) => (
                  <button
                    key={color}
                    aria-label={`Paint with yarn ${i + 1}`}
                    aria-pressed={ink === i}
                    onClick={() => setInk(i)}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </fieldset>
              <label>
                <input
                  type="checkbox"
                  checked={mirror}
                  onChange={(e) => setMirror(e.target.checked)}
                />{' '}
                Mirror stitches
              </label>
              <button
                className="rug-undo"
                onClick={undo}
                disabled={!canUndo}
                aria-keyshortcuts="Control+z Meta+z"
              >
                <Undo2 size={15} /> Undo stroke
              </button>
            </div>
          )}
          {!drawing && (
            <button
              className="rug-surprise"
              onClick={() => {
                const pattern =
                  patterns[Math.floor(Math.random() * patterns.length)].id
                const palette =
                  palettes[
                    (palettes.findIndex((p) => p.id === design.palette) +
                      1 +
                      Math.floor(Math.random() * 3)) %
                      palettes.length
                  ].id
                onDesign({ palette, pattern, pixels: patternPixels(pattern) })
              }}
            >
              <Shuffle size={14} /> Surprise me
            </button>
          )}
          <PriceTag design={design} />
        </div>
      </div>
      <label className="carpet-name">
        <span className="sr-only">Name your carpet</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="Name your carpet"
        />
      </label>
      <MakeCarpetButton
        design={design}
        disabled={!ready}
        reduced={reduced}
        onClick={() => {
          onMake(name.trim())
          setName('')
        }}
      />
    </div>
  )
}
