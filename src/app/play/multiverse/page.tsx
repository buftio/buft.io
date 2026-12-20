import type { Metadata } from 'next'
import { Game } from '@/toys/multiverse/game'
import './game.css'
import './waking-eye.css'
import './hud.css'
import './windows.css'
import './book.css'
import './work.css'
import './night.css'
import './mill.css'
import './ending.css'
import './dawnhold.css'
import './atlas.css'
import './plates.css'

const title = 'Someone Always Blinks'
const description =
  'Stand perfectly still when the great eye passes overhead. Nine fires have burned on a lake for ten years, and tonight they are going out.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/play/multiverse' },
  openGraph: { title, description, url: '/play/multiverse', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function Page() {
  return <Game />
}
