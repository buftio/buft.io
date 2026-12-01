import { Home } from '@/components/home'
import { contactEmail, role, siteUrl } from '@/lib/site'

const person = {
  '@type': 'Person',
  '@id': `${siteUrl}/#igor`,
  name: 'Igor Ostanin',
  jobTitle: role,
  description: `${role} building voice AI, scientific tools, recruiting workflows, and editor tools for Halo.`,
  url: siteUrl,
  email: `mailto:${contactEmail}`,
  sameAs: ['https://github.com/buftio', 'https://www.linkedin.com/in/buftio'],
}

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    person,
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'buft.io',
      inLanguage: 'en',
      publisher: { '@id': `${siteUrl}/#igor` },
    },
    {
      '@type': 'ProfilePage',
      '@id': `${siteUrl}/#profile`,
      url: siteUrl,
      mainEntity: { '@id': `${siteUrl}/#igor` },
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
