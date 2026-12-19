export const scenes = {
  glass: { length: 6.34, caption: 'Pip · “He saw it from his side.”' },
  bird: {
    length: 5.62,
    caption: 'A third time he said no. Then the redstart sang.',
  },
  stripe: {
    length: 5.76,
    caption: 'We shut our light. The shadow grew brighter.',
  },
  beacon: { length: 5.84, caption: 'The light went round without a keeper.' },
  kick: { length: 5.2, caption: 'The first bell wakes the next.' },
}
export type Scene = keyof typeof scenes
