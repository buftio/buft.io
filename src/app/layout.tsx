import type { Metadata } from 'next'
import { homeTitle, siteUrl } from '@/lib/site'
import './globals.css'
import './garden.css'
import './project.css'
import './responsive.css'
import './frame.css'
import './crossing.css'
import './traveller.css'
import './passages.css'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: homeTitle,
    template: '%s · buft.io',
  },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
