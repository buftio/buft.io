'use client'
import { useSyncExternalStore } from 'react'

// The things a visitor changed are still there when they come round again.
// Only remember outcomes, never the visitor's text or a play history.
export type Memory =
  | 'dessert'
  | 'goal'
  | 'trading'
  | 'beacon'
  | 'samuel'
  | 'aiko'
  | 'night-watch'
  | 'bottle'
  | 'lantern'

const prefix = 'buft.valley.v1.'
const here = new Set<Memory>()
const listeners = new Set<() => void>()

function notify() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener('storage', notify)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) window.removeEventListener('storage', notify)
  }
}

export function remembers(what: Memory) {
  if (typeof window === 'undefined') return false
  if (here.has(what)) return true
  try {
    return localStorage.getItem(prefix + what) === '1'
  } catch {
    return false
  }
}

export function remember(what: Memory) {
  if (typeof window === 'undefined' || remembers(what)) return
  try {
    localStorage.setItem(prefix + what, '1')
  } catch {
    here.add(what)
  }
  notify()
}

export function useMemory(what: Memory) {
  return useSyncExternalStore(
    subscribe,
    () => remembers(what),
    () => false,
  )
}

// A trip lasts only for this visit. A goal brings the team home with medals.
let atMatch = false
export function followBall() {
  atMatch = true
  notify()
}

export function bringTeamHome() {
  atMatch = false
  if (remembers('goal')) notify()
  else remember('goal')
}

export function teamAtMatch() {
  return atMatch
}

export function useAtMatch() {
  return useSyncExternalStore(subscribe, teamAtMatch, () => false)
}

let atDesk = false
export function bringCatToOffice() {
  if (atDesk) return
  atDesk = true
  notify()
}

export function useOfficeCat() {
  return useSyncExternalStore(
    subscribe,
    () => atDesk || remembers('samuel'),
    () => false,
  )
}
