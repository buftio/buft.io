import { Home } from '@/components/home'
import type { Metadata } from 'next'
import { description, homeTitle, siteUrl } from '@/lib/site'
import { person } from '@/lib/profile'

export const metadata: Metadata = {
  description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'buft.io',
    url: '/',
    title: homeTitle,
    description,
  },
}

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    person,
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl + '/',
      name: 'buft.io',
      inLanguage: 'en',
      publisher: { '@id': person['@id'] },
    },
    {
      '@type': 'ProfilePage',
      '@id': `${siteUrl}/#profile`,
      url: person.url,
      mainEntity: { '@id': person['@id'] },
      isPartOf: { '@id': `${siteUrl}/#website` },
    },
  ],
}

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Home />
    </>
  )
}
