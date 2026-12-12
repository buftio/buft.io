import type { Metadata } from 'next'
import { GardenPoster } from '@/components/three/garden-poster'
import { Brand } from '@/components/brand'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main className="lost">
      <GardenPoster />
      <Link className="brand" href="/" aria-label="buft.io, home">
        <Brand />
      </Link>
      <div className="lost-caption">
        <div className="eyebrow">404</div>
        <h1>
          Nothing grows here<span className="hot-dot">.</span>
        </h1>
        <p>This path leads out of the garden.</p>
        <Link className="enter-button" href="/">
          Back to the garden <ArrowUpRight size={19} />
        </Link>
      </div>
    </main>
  )
}
