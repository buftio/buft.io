import { BLUE, BOOT, BALL_RADIUS } from './football.ts'
export type Point = { x: number; y: number }
export type Orb = Point & {
  id: number
  spin: number
  loose?: boolean
  held?: boolean
}
export const squad = [
  { kit: 'striker', x: 44, number: 10 },
  { kit: 'home', x: 63, number: 1 },
  { kit: 'winger', x: 82, number: 7 },
] as const
export type Captain = (typeof squad)[number]['kit']
export type SceneState = {
  captain: Captain
  snow: boolean
  lift: number
  jump: 'waiting' | 'adjusting' | 'rolling' | 'delivered'
  missed: boolean
  jumper: Orb | null
  impact: number
  bell: number
  balls: Orb[]
  player: Point
  keeper: Point
  paused: boolean
  fanPokes: number[]
  football: Point | null
  trace: Point[]
  outcome: 'setup' | 'playing' | 'goal' | 'won' | 'lost'
  score: [number, number]
  reaction: 'neutral' | 'cheer' | 'slump'
  goalAge: number
  goalAt: Point | null
  clock: number
  deliveryAt: number | null
  arrivedAt: number | null
  reduced: boolean
  pitchBuilt: boolean
  pitchLive: boolean
}
export const WORLD_TOP = 23
export const WORLD_HEIGHT = 247
export const worldPercent = (y: number) =>
  ((y - WORLD_TOP) / WORLD_HEIGHT) * 100
export const PASSER = { x: BLUE.x, y: BLUE.y - BOOT - BALL_RADIUS }
const TUNNEL = [
  { x: 88, y: 114 },
  { x: 17, y: 138 },
  { x: 17, y: 176 },
  { x: 86, y: 186 },
  { x: 89, y: 189 },
  { x: 82, y: 244 },
]
export const JUNCTION = { x: 86.67, y: 90 }
export const MAIN_TRACK = [{ x: 85, y: 60 }, JUNCTION, ...TUNNEL]
export const SPARES = 6
export const CHANNEL = [
  { x: 95.8, y: 73 },
  { x: 95.8, y: 84 },
  JUNCTION,
  ...TUNNEL,
]
export const FIRST_BALL_CHANNEL = [
  ...MAIN_TRACK,
  { x: 75, y: PASSER.y },
  PASSER,
]
