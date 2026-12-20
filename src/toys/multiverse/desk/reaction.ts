import type { Run } from '../run'

type Gesture = 'answer' | 'doubt' | 'agree' | 'leave' | 'read'
export const reactions = new WeakMap<Run, { gesture: Gesture; at: number }>()

export function reactTo(run: Run, gesture: Gesture) {
  reactions.set(run, { gesture, at: run.t })
}
