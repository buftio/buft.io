import { useEffect, useRef } from 'react'
import { track } from '../../public/visit.js'

export function useGameProgress(
  page: string,
  playing: boolean,
  result: 'won' | 'lost' | null,
) {
  const state = useRef<'idle' | 'playing' | 'finished'>('idle')
  useEffect(() => {
    if (state.current === 'finished') {
      if (result) return
      state.current = 'idle'
    }
    if (state.current === 'idle' && (playing || result)) {
      track('start', page)
      state.current = 'playing'
    }
    if (result) {
      track('finish', page, result)
      state.current = 'finished'
    }
  }, [playing, result, page])
}
