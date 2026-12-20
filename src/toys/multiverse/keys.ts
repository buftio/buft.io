import type { Run } from './run.ts'
export function binding(e: Pick<KeyboardEvent, 'code' | 'key'>) {
  if (/^Key[A-Z]$/.test(e.code)) return e.code.slice(3).toLowerCase()
  return e.key.toLowerCase()
}

export function keyDown(run: Run, e: KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const k = binding(e),
    { mode, panel } = run.view
  if (k === 'escape') {
    e.preventDefault()
    if (e.repeat) return
    if (panel) run.close()
    else if (
      run.view.beat ||
      mode === 'intro' ||
      mode === 'travel' ||
      mode === 'end'
    )
      run.skip()
    else run.open('settings')
    return
  }
  if (panel === 'encounter' && run.watch.playable && !e.repeat) {
    if (k === ' ') {
      e.preventDefault()
      run.watch.toggle()
    }
    if (/^[1-4]$/.test(k)) run.defend(Number(k) - 1)
    return
  }
  if (mode !== 'play' || panel || run.view.beat) return
  if (
    [
      'w',
      's',
      'd',
      'a',
      'arrowleft',
      'arrowright',
      'arrowup',
      'arrowdown',
      'shift',
      'e',
      'q',
    ].includes(k)
  ) {
    e.preventDefault()
    run.hero.keys.add(k)
  } else if (!e.repeat) {
    if (k === 'f' && run.hero.near) run.inspect(run.hero.near)
    if (k === 'i') run.open('pack')
    if (k === 'm') run.open('map')
    if (k === 'j') run.open('notes')
    if (k === '1') run.light(true)
    if (k === '2') run.light(false)
    if (k === '-' || k === '=') run.hero.zoom(k === '-' ? 0.12 : -0.12)
  }
}
