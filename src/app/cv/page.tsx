import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowUpRight } from 'lucide-react'
import { Brand } from '@/components/brand'
import { ContactLinks } from '@/components/story-end'
import { WorkHistory } from '@/components/work-history'
import { glitePaper, role, siteUrl } from '@/lib/site'
import { author } from '@/lib/profile'
import { PrintCV } from './print-cv'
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
      <article className="cv-sheet">
        <header className="cv-intro">
          <Link
            prefetch={false}
            href="/"
            className="brand"
            aria-label="buft.io, Igor Ostanin’s portfolio"
          >
            <Brand />
          </Link>
          <div className="cv-embers" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <PrintCV />
          <h1>
            Igor Ostanin<span className="hot-dot">.</span>
          </h1>
          <p>{role}</p>
          <div className="cv-contact">
            <ContactLinks />
            <a className="cv-site" href={siteUrl}>
              buft.io
            </a>
          </div>
        </header>
        <WorkHistory />
        <h2>Research</h2>
        <section className="cv-paper">
          <a href={glitePaper.url}>
            {glitePaper.title} <ArrowUpRight size={16} />
          </a>
          <p>Co-author · arXiv preprint · 2026</p>
          <p>
            We built a framework for running and checking experiments in
            parallel. At BEA 2026, our system for predicting which words
            learners find difficult placed first in the closed track for
            Spanish, German and Mandarin.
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
