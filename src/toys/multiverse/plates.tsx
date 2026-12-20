import { useEffect, useReducer } from 'react'
import { has, type Save } from './story/types'
import type { Props } from './game'
import type { Run } from './run'
import { firstCut } from './prologue'

function arrival(s: Save) {
  if (s.chapter === 10) return 'ashes'
  if (s.chapter === 0) return 'lake'
  if (s.chapter === 1 && has(s, 'word')) return 'cakehouse'
  if (s.chapter === 2 && has(s, 'bell')) return 'fans'
}
function prologue(s: Save, shot: number, time: number) {
  switch (shot) {
    case 1:
      return 'dawn'
    case 2:
      if (time > 26) return 'face'
      if (s.ending === 'watch') return time < firstCut ? 'clean' : 'first'
      return 'score'
    case 3:
      return time < 35.4 ? 'eye' : 'blink'
    case 4:
      return time < 42 ? 'nine' : time < 48.5 ? 'half' : 'dark'
    case 5:
      return time < 56 ? 'edge' : 'below'
    case 6:
      return time < 71 ? 'whale' : 'pilgrim'
    default:
      return 'title'
  }
}
function moment(run: Run) {
  const { mode, beat, shot, save: s } = run.view
  const t = run.since
  if (mode === 'title') return 'title'
  if (mode === 'intro' || s.ending === 'watch') return prologue(s, shot, t)
  if (mode === 'travel') return 'cross-' + (s.chapter + 1)
  if (s.ending === 'wall') return ['jar', 'sand', 'moth', 'wall'][shot]
  if (s.ending === 'turns') {
    const both = has(s, 'aiko') && has(s, 'samuel')
    const suffix = both ? '' : has(s, 'aiko') ? '-aiko' : '-samuel'
    return [
      'pass' + suffix,
      'gates' + suffix,
      'carry',
      'through',
      'unlit',
      'fish' + suffix,
      'meal' + suffix,
      'sleep',
      'sleep',
    ][shot]
  }
  if (beat === 'hire') return has(s, 'aiko') ? 'hire-aiko' : 'hire-samuel'
  if (beat === 'meet' && run.beatTime > 2.09 && run.beatTime < 4.51)
    return 'snuff'
  if (beat === 'kick' && run.beatTime > 2.56) return 'bell'
  if (beat === 'maw' && run.beatTime > 3.47) return 'stain'
  if (beat === 'twin' && shot < 3) return shot === 0 ? 'flame' : 'cyan'
  if (beat === 'twin' && run.beatTime < 6.42) return 'feet'
  if (beat === 'cake' && run.beatTime < 3.73) return 'slice'
  return beat ?? arrival(s) ?? run.area.site
}
const fireX = [89.8, 80, 69.7, 60.4, 50.1, 40.1, 30, 19.3, 8.1]
const url = (name: string) => 'url(/stills/multiverse/' + name + '.avif)'
export function Plates({ run }: Props) {
  const { mode, beat, shot, save, curtain } = run.view
  const moving = !curtain && (mode === 'intro' || mode === 'end' || !!beat)
  const [, tick] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    if (!moving) return
    const id = setInterval(tick, 162)
    return () => clearInterval(id)
  }, [moving])
  const pic = moment(run)
  const faces =
    save.ending === 'turns' && shot === 4
      ? save.doors.flatMap((open, i) =>
          open && run.since >= 25.31 + i * 0.91
            ? [
                'radial-gradient(ellipse 6.4% 23% at ' +
                  fireX[i] +
                  '% 56%, #000 52%, transparent)',
              ]
            : [],
        )
      : []
  const backgroundImage = url(pic)
  const maskImage = faces.join(', ')
  return (
    <div
      className="mv-plates"
      data-action={moving || mode === 'travel' || undefined}
      data-image={pic}
      aria-hidden
    >
      <div className="mv-poster" style={{ backgroundImage }} />
      {(moving || mode === 'travel') && (
        <div className="mv-tableau" style={{ backgroundImage }}>
          {maskImage && (
            <div style={{ backgroundImage: url('together'), maskImage }} />
          )}
        </div>
      )}
    </div>
  )
}
