import { hasShortcutModifier } from '@/lib/keyboard'
import { useLayoutEffect, useRef } from 'react'

const positions = [
  'Top left',
  'Top middle',
  'Top right',
  'Bottom left',
  'Bottom middle',
  'Bottom right',
]

export function Places({
  keyboard,
  taken,
  choose,
  cancel,
}: {
  keyboard: boolean
  taken: boolean[]
  choose: (index: number) => void
  cancel: () => void
}) {
  const cells = useRef<(HTMLButtonElement | null)[]>([])
  useLayoutEffect(() => {
    if (keyboard) cells.current[0]?.focus({ preventScroll: true })
  }, [keyboard])
  return positions.map((position, i) => (
    <button
      key={position}
      ref={(element) => {
        cells.current[i] = element
      }}
      className="q-place"
      aria-label={position + (taken[i] ? ', filled' : '')}
      aria-disabled={taken[i]}
      onClick={() => {
        if (!taken[i]) choose(i)
      }}
      onKeyDown={(event) => {
        if (hasShortcutModifier(event)) return
        const next = {
          ArrowLeft: i % 3 === 0 ? i : i - 1,
          ArrowRight: i % 3 === 2 ? i : i + 1,
          ArrowUp: i % 3,
          ArrowDown: (i % 3) + 3,
        }[event.key]
        if (next !== undefined) {
          event.preventDefault()
          cells.current[next]?.focus({ preventScroll: true })
        } else if (event.key === 'Escape') {
          event.preventDefault()
          cancel()
        }
      }}
    />
  ))
}
