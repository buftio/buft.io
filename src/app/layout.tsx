import type { Metadata } from 'next'
import { homeTitle, siteUrl } from '@/lib/site'
import '../styles/globals.css'
import '../styles/garden.css'
import '../styles/project.css'
import '../styles/responsive.css'
import '../styles/frame.css'
import '../styles/crossing.css'
import '../styles/traveller.css'
import '../styles/passages.css'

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
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
