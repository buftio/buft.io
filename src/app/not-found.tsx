import type { Metadata } from 'next'
import { PaperBoat } from '@/components/paper-boat'
import { Brand } from '@/components/brand'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main className="lost">
      <Link className="brand" href="/#paper-boat" aria-label="buft.io, home">
        <Brand />
      </Link>
      <div className="lost-caption">
        <div className="eyebrow">404 · Page not found</div>
        <h1>
          Wrong shore<span className="hot-dot">.</span>
        </h1>
        <Link className="enter-button" href="/#paper-boat">
          <ArrowLeft size={19} aria-hidden="true" /> Back to the lake
          <span className="paper-crossing" aria-hidden="true">
            <PaperBoat />
          </span>
        </Link>
      </div>
    </main>
  )
}
