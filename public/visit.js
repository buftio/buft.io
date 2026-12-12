const key = 'buft.visit'
const idle = 30 * 60_000
let current

function source() {
  if (!document.referrer) return 'Direct'
  const host = new URL(document.referrer).hostname
  if (host === location.hostname) return 'Direct'
  if (/^(www\.)?google\.[a-z.]+$/.test(host)) return 'Google'
  if (/(^|\.)linkedin\.com$|^lnkd\.in$/.test(host)) return 'LinkedIn'
  if (/(^|\.)github\.com$/.test(host)) return 'GitHub'
  return 'Other'
}

function session(now) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null')
    if (saved && typeof saved.id === 'string' && Number.isFinite(saved.last))
      current = saved
  } catch {
    // Storage can be disabled.
  }
  if (!current || now - current.last >= idle) {
    current = { id: crypto.randomUUID(), source: source() }
  }
  current.last = now
  try {
    sessionStorage.setItem(key, JSON.stringify(current))
  } catch {
    // Keep the visit in memory.
  }
  return current
}

export function track(action, page, target = '') {
  if (
    location.origin !== 'https://buft.io' ||
    navigator.doNotTrack === '1' ||
    navigator.globalPrivacyControl ||
    !crypto.randomUUID
  )
    return
  const { id, source } = session(Date.now())
  const device =
    innerWidth < 640 ? 'Mobile' : innerWidth < 1024 ? 'Tablet' : 'Desktop'
  void fetch('/api/visit', {
    method: 'POST',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, source, device, action, page, target }),
  }).catch(() => {})
}
