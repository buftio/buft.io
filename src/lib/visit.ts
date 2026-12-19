import { visitSource } from './referrals.ts'

const key = 'buft.visit'
const idle = 30 * 60_000

declare global {
  interface Navigator {
    globalPrivacyControl?: boolean
  }
}

type Visit = { id: string; source: string; last: number }
let current: Visit | undefined

function session(now: number) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null')
    if (saved && typeof saved.id === 'string' && Number.isFinite(saved.last))
      current = saved
  } catch {
    // Storage can be disabled.
  }
  if (!current || now - current.last >= idle) {
    current = {
      id: crypto.randomUUID(),
      source: visitSource(document.referrer, location),
      last: now,
    }
  }
  current.last = now
  try {
    sessionStorage.setItem(key, JSON.stringify(current))
  } catch {
    // Keep the visit in memory.
  }
  return current
}

function visitor() {
  if (
    location.origin !== 'https://buft.io' ||
    navigator.doNotTrack === '1' ||
    navigator.globalPrivacyControl ||
    !crypto.randomUUID
  )
    return
  return session(Date.now())
}

export function track(action: string, page: string, target = '') {
  const visit = visitor()
  if (visit) send(visit, { action, page, target })
}

function send(
  { id, source }: Visit,
  details: { action: string; page: string; target: string; elapsed?: number },
) {
  const device =
    innerWidth < 640 ? 'Mobile' : innerWidth < 1024 ? 'Tablet' : 'Desktop'
  void fetch('/api/visit', {
    method: 'POST',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, source, device, ...details }),
  }).catch(() => {})
}

export function measurePage(page: string) {
  let started: number | null = null
  let visit: Visit | undefined
  function pause() {
    if (started === null) return
    const elapsed = Math.min(idle, Math.round(performance.now() - started))
    started = null
    if (
      visit &&
      elapsed > 0 &&
      !navigator.globalPrivacyControl &&
      navigator.doNotTrack !== '1'
    )
      send(visit, { action: 'time', page, target: '', elapsed })
  }
  function sync() {
    if (document.hidden) return pause()
    if (started !== null) return
    visit = visitor()
    if (visit) started = performance.now()
  }
  sync()
  document.addEventListener('visibilitychange', sync)
  window.addEventListener('pagehide', pause)
  window.addEventListener('pageshow', sync)
  return () => {
    document.removeEventListener('visibilitychange', sync)
    window.removeEventListener('pagehide', pause)
    window.removeEventListener('pageshow', sync)
    pause()
  }
}
