import type { Metadata } from 'next'
import { homeTitle, role, siteUrl } from '@/lib/site'
import './globals.css'
import './garden.css'
import './experience.css'
import './project.css'
import './responsive.css'
import './frame.css'

const description = `${role}. Voice AI at Glite, scientific tools at Quantori and EPAM, recruiting software at Yandex, and Halo and FIFA at Sperasoft.`

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: homeTitle,
    template: '%s · buft.io',
  },
  description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'buft.io',
    url: '/',
    title: homeTitle,
    description,
  },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  )
}
