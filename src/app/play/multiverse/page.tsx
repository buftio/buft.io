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

export const metadata: Metadata = {
  title: 'Someone Always Blinks',
  description:
    'Nine fires are going out on the lake. Follow a stranger through nine clay worlds in a single-player adventure.',
  alternates: { canonical: '/play/multiverse' },
}

export default function Page() {
  return <Game />
}
