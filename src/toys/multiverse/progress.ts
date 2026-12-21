import { stages } from '../../lib/multiverse-events.ts'
import type { Run } from './run.ts'

export function followProgress(
  run: Run,
  send: (action: string, target?: string) => void,
) {
  let previous = run.view
  let ready = false
  let played = false
  function play() {
    if (played || run.view.mode !== 'play') return
    played = true
    send('start')
  }
  const stop = run.subscribe(() => {
    const { ready: loaded, mode, panel, save } = run.view
    const before = previous.mode
    previous = run.view
    if (loaded && !ready) {
      ready = true
      send('ready', run.map ? 'map' : '3d')
    }
    if (panel === 'inspect') play()
    if (mode === before) return
    if (
      mode === 'intro' ||
      (mode === 'play' && before !== 'intro' && before !== 'travel')
    ) {
      played = false
      send('launch', mode === 'intro' ? 'new' : 'resume')
    }
    if (mode === 'play') send('chapter', stages[save.chapter])
    if (mode === 'travel') send('cross', stages[save.chapter])
    if (mode === 'end') send('finish', save.ending)
  })
  return { play, stop }
}
