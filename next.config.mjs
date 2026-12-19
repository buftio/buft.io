import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

// public/_headers caches models for a year, so each build names its bytes.
const model = (name) => {
  const bytes = readFileSync(new URL(`public/${name}.glb`, import.meta.url))
  const version = createHash('sha256').update(bytes).digest('hex').slice(0, 10)
  return `/${name}.glb?v=${version}`
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  agentRules: false,
  env: {
    SITTING_MODEL: model('sitting'),
    ROCK_MODEL: model('rock'),
    CAFE_MODEL: model('glite-room'),
  },
  // OpenNext's cache interception adds stale-while-revalidate to pages, and
  // Firefox would then show the previous deploy once after every release.
  async headers() {
    const fresh = [
      { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
    ]
    return [
      '/',
      '/cv',
      '/thanks',
      '/play/carving',
      '/play/multiverse',
      '/p/:slug',
    ].map((source) => ({ source, headers: fresh }))
  },
  async redirects() {
    return [
      {
        source: '/play/carving/index.html',
        destination: '/play/carving',
        permanent: false,
      },
      {
        source: '/play/carving/relief.html',
        destination: '/play/carving',
        permanent: false,
      },
      {
        source: '/play/carving/relief',
        destination: '/play/carving',
        permanent: false,
      },
    ]
  },
  reactStrictMode: false,
}

export default nextConfig
