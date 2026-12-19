import { chapters } from './story/index.ts'
import type { Save, Settings } from './story/types.ts'

const key = 'buft.multiverse.v1'
export function fresh(): Save {
  return {
    chapter: 0,
    flags: [],
    pack: [],
    doors: [],
    work: {},
    position: [0.5, 1.7],
    flame: false,
    seconds: 0,
  }
}
export const defaults: Settings = {
  quality: 'auto',
  volume: 0.55,
  reduced: false,
}

function valid(s: Save) {
  return (
    !!s &&
    Number.isInteger(s.chapter) &&
    !!chapters[s.chapter] &&
    Array.isArray(s.flags) &&
    s.flags.every((f) => typeof f === 'string') &&
    Array.isArray(s.pack) &&
    s.pack.every((f) => typeof f === 'string') &&
    Array.isArray(s.doors) &&
    s.doors.length === Math.max(0, s.chapter - 1) &&
    s.doors.every((d) => typeof d === 'boolean') &&
    s.work &&
    typeof s.work === 'object' &&
    !Array.isArray(s.work) &&
    Object.values(s.work).every(
      (w) => typeof w === 'string' || Number.isFinite(w),
    ) &&
    Array.isArray(s.position) &&
    s.position.length === 2 &&
    s.position.every(Number.isFinite) &&
    Number.isFinite(s.seconds) &&
    s.seconds >= 0 &&
    typeof s.flame === 'boolean' &&
    (!s.ending || ['watch', 'wall', 'turns'].includes(s.ending))
  )
}
export function readSave(reduced: boolean) {
  const settings = { ...defaults, reduced }
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? 'null')
    const v = stored?.settings
    if (
      v &&
      Number.isFinite(v.volume) &&
      v.volume >= 0 &&
      v.volume <= 1 &&
      ['auto', 'high', 'low', 'map'].includes(v.quality) &&
      typeof v.reduced === 'boolean'
    ) {
      settings.volume = v.volume
      settings.quality = v.quality
      settings.reduced = v.reduced
    }
    return {
      settings,
      save: valid(stored?.save) ? (stored.save as Save) : null,
    }
  } catch {
    return { settings, save: null }
  }
}
export function writeSave(settings: Settings, save: Save | null) {
  try {
    localStorage.setItem(key, JSON.stringify({ settings, save }))
    return true
  } catch {
    return false
  }
}
