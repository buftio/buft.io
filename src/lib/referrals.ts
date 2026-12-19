const referrals: [string, string, ...string[]][] = [
  ['Three.js', 'threejs', 'threejs.org'],
  ['Codrops', 'codrops', 'tympanus.net', 'codrops.com'],
  ['Awwwards', 'awwwards', 'awwwards.com'],
  ['FWA', 'fwa', 'thefwa.com'],
  ['Recent', 'recent', 'recent.design'],
  ['Hacker News', 'hn', 'news.ycombinator.com'],
  ['Reddit', 'reddit', 'reddit.com', 'redd.it'],
  ['X', 'x', 'x.com', 'twitter.com', 't.co'],
  ['LinkedIn', 'linkedin', 'linkedin.com', 'lnkd.in'],
  ['GitHub', 'github', 'github.com'],
]

export const sources = new Set([
  'Direct',
  'Other',
  'Google',
  ...referrals.map(([name]) => name),
])

export function visitSource(
  referrer: string,
  location: { search: string; hostname: string },
) {
  const tag = new URLSearchParams(location.search)
    .get('utm_source')
    ?.toLowerCase()
  if (tag) {
    const tagged = referrals.find(
      ([name, alias]) => tag === alias || tag === name.toLowerCase(),
    )
    if (tagged) return tagged[0]
  }
  if (!referrer) return 'Direct'
  let host
  try {
    host = new URL(referrer).hostname
  } catch {
    return 'Other'
  }
  if (!host) return 'Other'
  if (host === location.hostname) return 'Direct'
  if (/^(www\.)?google\.[a-z.]+$/.test(host)) return 'Google'
  for (const [name, , ...domains] of referrals) {
    if (
      domains.some((domain) => host === domain || host.endsWith('.' + domain))
    )
      return name
  }
  return 'Other'
}
