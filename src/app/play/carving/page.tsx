import type { Metadata } from 'next'
import { shrinePath } from '@/lib/site'
import { Studio } from '@/toys/carving/studio'
import './water-garden.css'
import './stone.css'

export const metadata: Metadata = {
  title: 'Stone carving · Igor Ostanin',
  description:
    'Turn a soapstone cube and carve it from all six sides. Leave your carving on the lake.',
  alternates: { canonical: shrinePath },
}

export default function Page() {
  return <Studio />
}
