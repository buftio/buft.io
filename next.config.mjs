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
  transpilePackages: ['three'],
  devIndicators: false,
  agentRules: false,
  env: {
    SITTING_MODEL: model('sitting'),
    ROCK_MODEL: model('rock'),
    CAFE_MODEL: model('glite-room'),
  },
  async redirects() {
    return [
      {
        source: '/play/carving/index.html',
        destination: '/play/carving',
        permanent: false,
      },
    ]
  },
  // we're never run in production, so lets experience the full power of react
  reactStrictMode: false,
}

export default nextConfig
