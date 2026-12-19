import type { MetadataRoute } from 'next'
import { description } from '@/lib/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Igor Ostanin · buft.io',
    short_name: 'buft.io',
    description,
    start_url: '/',
    display: 'standalone',
    background_color: '#1a0f1c',
    theme_color: '#1a0f1c',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
