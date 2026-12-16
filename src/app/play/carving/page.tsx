import type { Metadata } from 'next'
import { shrinePath } from '@/lib/site'
import { Spring } from '@/components/spring/spring'
import './spring.css'

export const metadata: Metadata = {
  title: 'Stone Shrine · Igor Ostanin',
  description:
    'Carve a stream into the stone and bring a little mountain garden to life.',
  alternates: { canonical: shrinePath },
}

export default function Page() {
  return <Spring />
}
