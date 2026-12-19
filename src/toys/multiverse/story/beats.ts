export const scenes = {
  stripe: {
    length: 5.76,
    caption: 'We shut our light. The shadow grew brighter.',
  },
  beacon: { length: 5.84, caption: 'The light went round without a keeper.' },
  kick: { length: 5.2, caption: 'The first bell wakes the next.' },
}
export type Scene = keyof typeof scenes
