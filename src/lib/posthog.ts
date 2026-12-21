import { sources } from './referrals.ts'
import { projects } from './projects.ts'
import { multiverseEvent } from './multiverse-events.ts'
import { siteUrl, shrinePath, multiversePath } from './site.ts'

const pages = new Map<string, string>(
  projects.map((p) => [p.id, '/p/' + p.slug]),
)
pages.set('home', '/')
pages.set('cv', '/cv')
pages.set('thanks', '/thanks')
pages.set('carving', shrinePath)
pages.set('multiverse', multiversePath)

const games = new Set([
  'carving',
  'glite',
  'quantori',
  'yandex',
  'epam',
  'sperasoft',
  'kontur',
  'lumiprobe',
])

type Payload = Record<string, unknown>
function eventName({ action, page, target, elapsed }: Payload) {
  if (
    action === 'time' &&
    target === '' &&
    typeof elapsed === 'number' &&
    Number.isInteger(elapsed) &&
    elapsed > 0 &&
    elapsed <= 1_800_000
  )
    return 'page_visible'
  if (typeof page === 'string' && games.has(page)) {
    if (action === 'start' && target === '') return 'game_started'
    if (
      action === 'finish' &&
      page !== 'carving' &&
      (target === 'won' || target === 'lost')
    )
      return 'game_finished'
  }
  if (action === 'view' && target === '') return '$pageview'
  if (page === 'multiverse') return multiverseEvent(action, target)
  if (action === 'cv' && (page === 'home' || page === 'cv') && target === '')
    return 'cv_opened'
  if (action === 'revealed' && page === 'carving' && target === '')
    return 'shrine_revealed'
  if (
    action === 'shrine' &&
    (page === 'home' || (page === 'cv' && target === 'cv')) &&
    (target === 'stone' || target === 'cv')
  )
    return 'shrine_clicked'
  if (
    action === 'contact' &&
    page !== 'carving' &&
    (target === 'email' || target === 'linkedin' || target === 'github')
  )
    return 'contact_clicked'
}

export function captureEvent(data: unknown) {
  if (!data || typeof data !== 'object') return
  const { id, source, device, page, target, elapsed } = data as Payload
  const event = eventName(data as Payload)
  if (
    !event ||
    typeof id !== 'string' ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
      id,
    )
  )
    return
  if (typeof source !== 'string' || !sources.has(source)) return
  if (
    typeof device !== 'string' ||
    !['Mobile', 'Tablet', 'Desktop'].includes(device)
  )
    return
  if (typeof page !== 'string') return
  const path = pages.get(page)
  if (!path) return
  return {
    event,
    uuid: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    distinct_id: id,
    session_id: id,
    options: { process_person_profile: false },
    properties: {
      $current_url: siteUrl + path,
      $pathname: path,
      $host: 'buft.io',
      $device_type: device,
      $geoip_disable: true,
      source,
      page,
      ...(path.startsWith('/p/') ? { project: page } : {}),
      ...(event === 'page_visible' ? { visible_ms: elapsed } : {}),
      ...(target ? { target } : {}),
    },
  }
}

export async function collect(
  request: Request,
  token: string | undefined,
  region: string | undefined,
) {
  const status = (code: number) => new Response(null, { status: code })
  if (request.headers.get('origin') !== siteUrl) return status(403)
  if (
    request.headers.get('dnt') === '1' ||
    request.headers.get('sec-gpc') === '1' ||
    /bot|spider|crawler|preview/i.test(request.headers.get('user-agent') || '')
  )
    return status(204)
  if (!token?.startsWith('phc_') || (region !== 'us' && region !== 'eu'))
    return status(503)
  if (
    request.headers.get('content-type') !== 'application/json' ||
    Number(request.headers.get('content-length') ?? Infinity) > 512
  )
    return status(400)
  const event = captureEvent(await request.json().catch(() => null))
  if (!event) return status(400)

  try {
    const result = await fetch(
      'https://' + region + '.i.posthog.com/i/v1/analytics/events',
      {
        method: 'POST',
        redirect: 'manual',
        signal: AbortSignal.timeout(5000),
        headers: {
          Authorization: 'Bearer ' + token,
          'Content-Type': 'application/json',
          'User-Agent': 'buft.io/1.0',
          'PostHog-Sdk-Info': 'buft-web/1.0',
          'PostHog-Request-Id': crypto.randomUUID(),
          'PostHog-Attempt': '1',
          'PostHog-Request-Timestamp': event.timestamp,
        },
        body: JSON.stringify({ created_at: event.timestamp, batch: [event] }),
      },
    )
    if (!result.ok) return status(502)
    const { results } = await result.json()
    return status(results?.[event.uuid]?.result === 'ok' ? 204 : 502)
  } catch {
    return status(502)
  }
}
