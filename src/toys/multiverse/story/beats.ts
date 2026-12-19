export const scenes = {
  child: {
    length: 5.36,
    caption: 'The guards lose sight of him the moment he turns.',
  },
  maw: { length: 8.41, caption: 'The light held it still.' },
  twin: { length: 13.54, caption: 'In the dark someone stood beside me.' },
  embrace: {
    length: 6.62,
    caption: 'In our two books, the same mistakes. Even the blot on the S.',
  },
  ring: { length: 7.56, caption: 'His light closes the ring.' },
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
