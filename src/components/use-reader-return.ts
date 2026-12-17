'use client'

import { useEffect, useSyncExternalStore } from 'react'

function subscribe(notify: () => void) {
  window.navigation?.addEventListener('currententrychange', notify)
  return () =>
    window.navigation?.removeEventListener('currententrychange', notify)
}

function previousPage() {
  const nav = window.navigation
  const entry = nav?.currentEntry
  const href = entry
    ? nav.entries()[entry.index - 1]?.url
    : history.length > 1 && document.referrer
  if (!href || history.state?.dialog) return null
  const url = new URL(href)
  if (url.origin !== location.origin) return null
  if (url.pathname === '/cv') return 'CV'
  if (url.pathname === '/thanks') return 'Thanks'
  return null
}

export function useReaderReturn() {
  return useSyncExternalStore(subscribe, previousPage, () => null)
}

export function useReaderPosition() {
  useEffect(() => {
    const record = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return
      const row =
        event.target instanceof Element &&
        event.target.closest<HTMLAnchorElement>(
          'a[href^="/p/"],a[href^="/play/"]',
        )
      if (!row || row.target) return
      const reader = {
        path: row.pathname,
        link: Array.from(document.links).indexOf(row),
        top: row.getBoundingClientRect().top,
        keyboard: event.detail === 0,
      }
      history.replaceState({ ...history.state, reader }, '')
    }
    document.addEventListener('click', record, true)
    const mark = history.state?.reader
    let cancelled = false
    if (mark && !location.hash)
      void document.fonts.ready.then(() => {
        if (cancelled) return
        const row = document.links[mark.link]
        history.replaceState({ ...history.state, reader: undefined }, '')
        if (!row || row.pathname !== mark.path) return
        const top = Math.min(mark.top, innerHeight - row.offsetHeight - 8)
        window.scrollBy({
          top: row.getBoundingClientRect().top - top,
          behavior: 'instant',
        })
        if (mark.keyboard) row.focus({ preventScroll: true })
      })
    return () => {
      cancelled = true
      document.removeEventListener('click', record, true)
    }
  }, [])
}
