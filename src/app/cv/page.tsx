import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowUpRight } from 'lucide-react'
import { Brand } from '@/components/brand'
import { ContactLinks } from '@/components/story-end'
import { WorkHistory } from '@/components/work-history'
import { glitePaper, role, siteUrl } from '@/lib/site'
import { author } from '@/lib/profile'
import { CVAnalytics } from './analytics'
import './cv.css'

const title = 'Igor Ostanin — Software engineering CV'
const description =
  'Igor Ostanin’s CV, from personal AI at Wabi to voice at Glite, research software at Quantori and game development at Sperasoft.'
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/cv' },
  openGraph: {
    title,
    description,
    url: '/cv',
    type: 'website',
    images: [{ url: '/opengraph-image.png', alt: 'Igor Ostanin’s portfolio' }],
    siteName: 'buft.io',
  },
}

const cv = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: title,
  url: siteUrl + '/cv',
  about: author,
  author,
  isPartOf: { '@id': siteUrl + '/#website' },
  citation: {
    '@type': 'ScholarlyArticle',
    name: glitePaper.title,
    url: glitePaper.url,
  },
}

export default function CVPage() {
  return (
    <main className="cv-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(cv) }}
      />
      <CVAnalytics />
      <article className="cv-sheet experience">
        <div className="cv-intro">
          <Link
            prefetch={false}
            href="/"
            className="brand"
            aria-label="Igor Ostanin’s portfolio"
          >
            <Brand />
          </Link>
          <h1>
            Igor Ostanin<span className="hot-dot">.</span>
          </h1>
          <p>{role}</p>
          <div className="cv-contact">
            <ContactLinks />
          </div>
        </div>
        <h2>Experience</h2>
        <WorkHistory />
        <h2>Research</h2>
        <section className="cv-paper">
          <a href={glitePaper.url}>
            {glitePaper.title} <ArrowUpRight size={16} />
          </a>
          <p>Co-author · arXiv preprint · 2026</p>
          <p>
            How do you let several AI agents run experiments at once and still
            reproduce their results? We built checks into the code so that a
            broken experiment stops before anyone relies on it.
          </p>
        </section>
        <footer>
          <Link prefetch={false} href="/">
            Explore the interactive portfolio <ArrowUpRight size={16} />
          </Link>
          <Link prefetch={false} href="/thanks">
            Thanks & inspirations
          </Link>
        </footer>
      </article>
    </main>
  )
}
