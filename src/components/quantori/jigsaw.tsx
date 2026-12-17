'use client'

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type RefObject,
} from 'react'
import Image from 'next/image'
import { Places } from './places'
import { Syringe } from 'lucide-react'
import type { Launch } from './courier'

const COLS = 3
const ROWS = 2
const sideTabs = [
  [1, -1],
  [-1, 1],
]
const bottomTabs = [[-1, 1, -1]]
const tilt = [-9, 7, 5, -6, 8, -5]
const deal = [3, 0, 5, 2, 1, 4]
const clues = [
  'Quantori heading, two straight edges',
  'Underlined text, a tab below',
  'Field notes heading, two straight edges',
  'Researcher with glasses and a pencil',
  'Golden diagram with a tab on each side',
  'Researcher with a laptop and a moon',
]
const PHONE = '(max-width: 700px), (max-height: 500px)'

function edge(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  sign: number,
  tab: number,
) {
  if (!sign) return `L ${x1} ${y1}`
  const ux = x1 - x0
  const uy = y1 - y0
  const length = Math.hypot(ux, uy)
  const nx = (uy / length) * tab * sign
  const ny = (-ux / length) * tab * sign
  const p = (a: number, b: number) =>
    `${x0 + ux * a + nx * b} ${y0 + uy * a + ny * b}`
  return [
    `L ${p(0.36, 0)}`,
    `C ${p(0.44, 0)} ${p(0.3, 1)} ${p(0.5, 1)}`,
    `C ${p(0.7, 1)} ${p(0.56, 0)} ${p(0.64, 0)}`,
    `L ${x1} ${y1}`,
  ].join(' ')
}

function outline(col: number, row: number, w: number, h: number, tab: number) {
  const top = row === 0 ? 0 : -bottomTabs[row - 1][col]
  const bottom = row === ROWS - 1 ? 0 : bottomTabs[row][col]
  const left = col === 0 ? 0 : -sideTabs[row][col - 1]
  const rightSide = col === COLS - 1 ? 0 : sideTabs[row][col]
  const [a, b, c, d] = [tab, tab + w, tab + h, tab]
  return [
    `M ${a} ${d}`,
    edge(a, d, b, d, top, tab),
    edge(b, d, b, c, rightSide, tab),
    edge(b, c, a, c, bottom, tab),
    edge(a, c, a, d, left, tab),
    'Z',
  ].join(' ')
}

function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () =>
      setSize({ width: element.offsetWidth, height: element.offsetHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return size
}

export function Sparks({
  count = 24,
  reach = 160,
}: {
  count?: number
  reach?: number
}) {
  return (
    <span className="q-sparks" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={
            {
              '--a': `${(i / count) * 360 + (i % 3) * 9}deg`,
              '--d': `${reach * (0.55 + ((i * 37) % 45) / 100)}px`,
              '--s': `${0.6 + ((i * 53) % 70) / 100}`,
              animationDelay: `${(i % 6) * 45}ms`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  )
}

export function Jigsaw({
  matched,
  onMatch,
  onPrepare,
  onSend,
}: {
  matched: number[]
  onMatch: (index: number) => void
  onPrepare: (launch: Launch) => void
  onSend: (launch: Launch) => void
}) {
  const board = useRef<HTMLDivElement>(null)
  const focusOnSend = useRef(false)
  const submit = useRef<HTMLButtonElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const { width, height } = useSize(stage)
  const [loose, setPieces] = useState(() =>
    tilt.map((angle) => ({ tilt: angle, z: 0 })),
  )
  const [selected, setSelected] = useState<number | null>(null)
  const held = useRef<HTMLButtonElement | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const [missed, setMissed] = useState(false)
  const [drag, setDrag] = useState<{
    index: number
    pointerId: number
    startX: number
    startY: number
    position?: { x: number; y: number }
    dx: number
    dy: number
  } | null>(null)
  const pieces = loose.map((piece, i) => ({
    ...piece,
    locked: matched.includes(i),
  }))
  const active = drag?.index ?? selected
  const solved = pieces.every((piece) => piece.locked)
  useEffect(() => {
    if (solved && focusOnSend.current)
      submit.current?.focus({ preventScroll: true })
  }, [solved])
  function sheet(): Launch {
    const rect = board.current!.getBoundingClientRect()
    const frame = stage
      .current!.closest('.q-stage')!
      .querySelector('figure')!
      .getBoundingClientRect()
    const image =
      stage.current!.querySelector<HTMLImageElement>('.q-piece .q-page')!
    return {
      x: (2 * (rect.left - frame.left + rect.width / 2)) / frame.width - 1,
      y: 1 - (2 * (rect.top - frame.top + rect.height / 2)) / frame.height,
      width: rect.width / frame.width,
      image,
    }
  }
  const phone = width > 0 && matchMedia(PHONE).matches
  const tall = (phone || width <= 900) && height > width
  const top = Math.max(height * 0.15, 90)
  const bottom = phone ? 12 : 64
  const boardW = tall
    ? Math.min(width * 0.86, (height - top - bottom - 20) / 1.47)
    : phone
      ? Math.min(width * 0.426, 520, height * 0.93)
      : Math.min(width * 0.414, 520, height * 0.69)
  const boardH = boardW * 0.6
  const w = boardW / COLS
  const h = boardH / ROWS
  const tab = Math.min(w, h) * 0.22
  const boardX = tall
    ? (width - boardW) / 2
    : width * (phone ? 0.58 : 0.42) - boardW / 2
  const boardY = tall ? top : (height - boardH) / 2
  const pw = (w + tab * 2) / width
  const ph = (h + tab * 2) / height
  const below = (boardY + boardH + 12) / height
  const spot = (index: number) => {
    if (!phone && !tall) {
      const right = boardX + boardW
      const [x, y] = [
        [boardX * 0.5, height * 0.39],
        [width * 0.72, boardY * 0.515],
        [boardX * 0.53, height * 0.75],
        [right + (width - right) * 0.29, height * 0.735],
        [boardX + boardW * 0.36, height - boardY * 0.5],
        [width * 0.48, boardY * 0.48],
      ][index]
      return { fx: x / width - pw / 2, fy: y / height - ph / 2 }
    }
    const slot = deal[index]
    if (!tall) {
      const col = slot % COLS
      const x =
        col === 2 ? (boardX + boardW + width) / 2 : ((col + 0.5) * boardX) / 2
      const header = Math.min(height * 0.2, 78)
      const y = header + (height - header) * (slot < COLS ? 0.25 : 0.75)
      return {
        fx: x / width - pw / 2,
        fy: Math.max(0, Math.min(y / height - ph / 2, 1 - ph)),
      }
    }
    return {
      fx: ((slot % COLS) + 0.5) / COLS - pw / 2,
      fy: slot < COLS ? below : Math.max(below, 1 - bottom / height - ph),
    }
  }
  const home = (index: number) => ({
    x: boardX + (index % COLS) * w - tab,
    y: boardY + Math.floor(index / COLS) * h - tab,
  })
  const fits = (index: number, x: number, y: number) => {
    const target = home(index)
    return (
      Math.hypot(x - target.x, y - target.y) <=
      Math.max(34, Math.min(w, h) * 0.55)
    )
  }
  const release = (placed?: number) => {
    if (keyboard) {
      const next =
        placed === undefined
          ? held.current
          : Array.from(
              stage.current!.querySelectorAll<HTMLButtonElement>('.q-piece'),
            ).find((_, i) => i !== placed && !pieces[i].locked)
      next?.focus({ preventScroll: true })
    }
    setSelected(null)
    setMissed(false)
    setKeyboard(false)
  }
  const lock = (index: number) => {
    if (pieces[index].locked) return
    focusOnSend.current = keyboard
    release(index)
    onMatch(index)
  }
  const grab = (index: number, event: PointerEvent<HTMLButtonElement>) => {
    if (pieces[index].locked || drag || !event.isPrimary || event.button !== 0)
      return
    if (event.currentTarget.hasPointerCapture?.(event.pointerId) === false)
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        /* Synthetic pointers cannot be captured; dragging still works while over the piece. */
      }
    const rect = stage.current!.getBoundingClientRect()
    const { fx, fy } = spot(index)
    held.current = event.currentTarget
    setKeyboard(false)
    setMissed(false)
    setDrag({
      index,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dx: event.clientX - rect.left - fx * width,
      dy: event.clientY - rect.top - fy * height,
    })
    const z = Math.max(...pieces.map((piece) => piece.z)) + 1
    setPieces((list) =>
      list.map((piece, i) => (i === index ? { ...piece, z } : piece)),
    )
  }
  const position = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag || drag.pointerId !== event.pointerId) return
    if (
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6
    )
      return
    const rect = stage.current!.getBoundingClientRect()
    const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v))
    return {
      x: clamp(event.clientX - rect.left - drag.dx, width - w - tab * 2),
      y: clamp(event.clientY - rect.top - drag.dy, height - h - tab * 2),
    }
  }
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const at = position(event)
    if (drag && at) setDrag({ ...drag, position: at })
  }
  const up = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag || drag.pointerId !== event.pointerId) return
    const at = position(event)
    if (at && fits(drag.index, at.x, at.y)) lock(drag.index)
    else
      setSelected(
        at || drag.position || selected === drag.index ? null : drag.index,
      )
    setDrag(null)
  }
  return (
    <div ref={stage} className={`q-jigsaw${solved ? ' is-solved' : ''}`}>
      {width > 0 && (
        <>
          <div
            ref={board}
            className="q-board"
            style={{ left: boardX, top: boardY, width: boardW, height: boardH }}
          >
            {selected !== null && !solved && !drag && (
              <Places
                key={selected}
                keyboard={keyboard}
                taken={pieces.map((piece) => piece.locked)}
                choose={(cell) => {
                  if (cell === selected) return lock(selected)
                  setMissed(true)
                  held.current?.animate(
                    matchMedia('(prefers-reduced-motion: reduce)').matches
                      ? [{ opacity: 1 }, { opacity: 0.68 }, { opacity: 1 }]
                      : [
                          { translate: '0' },
                          { translate: '-4px' },
                          { translate: '3px' },
                          { translate: '0' },
                        ],
                    { duration: 210, easing: 'ease-out' },
                  )
                }}
                cancel={release}
              />
            )}
          </div>
          {solved && (
            <div
              className="q-complete"
              style={{
                left: boardX,
                top: boardY,
                width: boardW,
                height: boardH,
              }}
            >
              <Image
                draggable={false}
                unoptimized
                loading="eager"
                width={1200}
                height={720}
                className="q-page"
                src="/field-note.svg"
                alt="I built a shared workspace for 70+ researchers."
              />
              <button
                ref={submit}
                className="q-send"
                onClick={() => onSend(sheet())}
              >
                Take it to the lab <Syringe size={16} aria-hidden />
              </button>
            </div>
          )}
          <output className="sr-only">
            {missed ? 'That piece does not fit there.' : ''}
          </output>
          {pieces.map((piece, index) => {
            const col = index % COLS
            const row = Math.floor(index / COLS)
            const { fx, fy } = spot(index)
            const at = piece.locked
              ? home(index)
              : drag?.index === index && drag.position
                ? drag.position
                : { x: fx * width, y: fy * height }
            return (
              <button
                key={index}
                className={`q-piece${piece.locked ? ' is-locked' : drag?.index === index ? ' is-held' : ''}`}
                style={{
                  left: at.x + tab,
                  top: at.y + tab,
                  width: w,
                  height: h,
                  scale:
                    (phone || tall) && !piece.locked && drag?.index !== index
                      ? 0.86
                      : 1,
                  zIndex: piece.locked ? 0 : piece.z + 1,
                  rotate:
                    piece.locked || drag?.index === index
                      ? '0deg'
                      : `${piece.tilt}deg`,
                }}
                aria-label={
                  clues[index] +
                  (piece.locked
                    ? ', placed'
                    : '. Pick up, then use the arrows and confirm.')
                }
                tabIndex={piece.locked ? -1 : 0}
                aria-pressed={active === index}
                aria-disabled={piece.locked}
                aria-hidden={solved || undefined}
                onClick={(event) => {
                  if (event.detail !== 0 || piece.locked || drag) return
                  held.current = event.currentTarget
                  setKeyboard(true)
                  setMissed(false)
                  setSelected(index)
                }}
                onPointerDown={(event) => grab(index, event)}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={() => setDrag(null)}
                onLostPointerCapture={() => setDrag(null)}
              >
                <span
                  aria-hidden="true"
                  style={{
                    inset: -tab,
                    clipPath: `path('${outline(col, row, w, h, tab)}')`,
                  }}
                >
                  <span
                    className="q-page-frame"
                    style={{
                      left: tab - col * w,
                      top: tab - row * h,
                      width: boardW,
                      height: boardH,
                    }}
                  >
                    <Image
                      draggable={false}
                      unoptimized
                      loading="eager"
                      width={1200}
                      height={720}
                      className="q-page"
                      src="/field-note.svg"
                      alt=""
                      onLoad={
                        index === 0
                          ? () => {
                              if (stage.current) onPrepare(sheet())
                            }
                          : undefined
                      }
                    />
                  </span>
                </span>
              </button>
            )
          })}
        </>
      )}
    </div>
  )
}
