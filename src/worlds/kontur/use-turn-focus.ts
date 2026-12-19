import { useEffect, type RefObject } from 'react'

const actions = '.k-stamp, .k-guide button, .k-buy, .is-done button'

// A delivery can take a second or two to produce the next item. Preserve the
// player's turn across the wait, until they move on or switch to a pointer.
export function useTurnFocus(stage: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = stage.current
    if (!root) return
    let playing = false
    const leave = () => {
      playing = false
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Tab' || event.key === 'Escape') leave()
      if (event.key !== 'Enter' && event.key !== ' ') return
      const target = event.target
      playing =
        target instanceof Element &&
        root.contains(target) &&
        target.matches(actions)
    }
    const advance = () => {
      if (
        !playing ||
        root.hasAttribute('data-flight') ||
        root.querySelector('dialog[open]')
      )
        return
      const next = root.querySelector<HTMLButtonElement>(
        '.k-buy, .is-done button, .k-stamp:not(:disabled), .k-guide:not([hidden]) button:enabled',
      )
      if (next && next !== document.activeElement)
        next.focus({ preventScroll: true })
    }
    const observer = new MutationObserver(advance)
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributeFilter: ['hidden', 'data-flight', 'disabled'],
    })
    document.addEventListener('keydown', onKey, true)
    document.addEventListener('pointerdown', leave, true)
    window.addEventListener('blur', leave)
    return () => {
      observer.disconnect()
      document.removeEventListener('keydown', onKey, true)
      document.removeEventListener('pointerdown', leave, true)
      window.removeEventListener('blur', leave)
    }
  }, [stage])
}
