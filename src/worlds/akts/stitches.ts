import { useRef, useState } from 'react'
import { COLS, ROWS, type RugDesign } from '../../components/marketdata/design'

export const twin = (index: number) => index - (index % COLS) * 2 + COLS - 1

export function useStitches(
  design: RugDesign,
  onDesign: (design: RugDesign) => void,
  ink: number,
  mirror: boolean,
) {
  const [history, setHistory] = useState<number[][]>([])
  const stroke = useRef<{
    from: number
    pixels: number[]
    changed: boolean
  } | null>(null)

  function finish() {
    stroke.current = null
  }
  function undo() {
    const pixels = history.at(-1)
    if (!pixels) return
    finish()
    setHistory((list) => list.slice(0, -1))
    onDesign({ ...design, pixels })
  }
  function paint(index: number) {
    if (index < 0 || index >= COLS * ROWS) return
    const from = stroke.current?.from ?? index
    const dx = (index % COLS) - (from % COLS)
    const dy = Math.floor(index / COLS) - Math.floor(from / COLS)
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1)
    const previous = stroke.current?.pixels ?? design.pixels
    const pixels = [...previous]
    for (let i = 1; i <= steps; i++) {
      const cell =
        from +
        Math.round((dx * i) / steps) +
        Math.round((dy * i) / steps) * COLS
      pixels[cell] = ink
      if (mirror) pixels[twin(cell)] = ink
    }
    const changed = pixels.some((color, i) => color !== previous[i])
    if (changed && !stroke.current?.changed)
      setHistory((list) => [...list.slice(-23), previous])
    stroke.current = {
      from: index,
      pixels,
      changed: changed || !!stroke.current?.changed,
    }
    if (changed) onDesign({ ...design, pixels })
  }
  return {
    paint,
    finish,
    undo,
    canUndo: history.length > 0,
    clear: () => setHistory([]),
  }
}
