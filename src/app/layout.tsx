import type { Metadata } from 'next'
import { homeTitle, role, siteUrl } from '@/lib/site'
import './globals.css'
import './garden.css'
import './experience.css'
import './project.css'
import './responsive.css'
import './frame.css'
import './harbor.css'
import './glite-objects.css'
import './glite.css'
import './marketdata-designer.css'
import './marketdata-button.css'
import './marketdata.css'
import './yandex.css'
import './yandex-flow.css'
import './yandex-responsive.css'
import './sperasoft.css'
import './lumiprobe.css'
import './lumiprobe-furniture.css'
import './lumiprobe-glossary.css'
import './lumiprobe-responsive.css'
import './quantori.css'
import './quantori-responsive.css'
import './kontur.css'
import './kontur-responsive.css'
import './epam.css'
import './epam-scan.css'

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
