export const stages = [
  'stone',
  'cafe',
  'pitch',
  'customs',
  'port',
  'desk',
  'ward',
  'lens',
  'dawnhold',
  'mill',
  'lake',
]

export function multiverseEvent(action: unknown, target: unknown) {
  if (typeof target !== 'string') return
  switch (action) {
    case 'ready':
      if (target === '3d' || target === 'map') return 'multiverse_ready'
      break
    case 'launch':
      if (target === 'new' || target === 'resume') return 'multiverse_launched'
      break
    case 'start':
      if (!target) return 'game_started'
      break
    case 'chapter':
      if (stages.includes(target)) return 'multiverse_chapter_entered'
      break
    case 'cross':
      if (stages.includes(target) && target !== 'lake')
        return 'multiverse_chapter_completed'
      break
    case 'finish':
      if (['watch', 'wall', 'turns'].includes(target)) return 'game_finished'
  }
}
