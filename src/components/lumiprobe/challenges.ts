import { structureKey, type Molecule } from './molecule.ts'

function structure(elements: string, bonds: [number, number][]): Molecule {
  return {
    atoms: [...elements].map((element, id) => ({
      id,
      element: element as 'C' | 'O',
      x: (id - (elements.length - 1) / 2) * 1.45,
      y: id % 2 ? 0.35 : -0.35,
    })),
    bonds,
  }
}

export const challenges = [
  {
    title: 'Make a connection',
    target: 'ethane',
    prompt: 'Tap C or drag it to the ring.',
    hint: 'Drop a carbon onto the bead. For taps, select a bead, then tap a dish.',
    goal: structure('CC', [[0, 1]]),
    discovery: 'One extra carbon turns methane into ethane.',
  },
  {
    title: 'A little oxygen',
    target: 'ethanol',
    prompt: 'Add an OH group.',
    hint: 'Connect two carbons, then attach OH to either end.',
    goal: structure('CCO', [
      [0, 1],
      [1, 2],
    ]),
    discovery: 'The -ol ending tells you there is an alcohol group.',
  },
  {
    title: 'The middle matters',
    target: 'propan-2-ol',
    prompt: 'Where does OH go?',
    hint: 'Build three carbons in a line. Attach OH to the middle one.',
    goal: structure('CCCO', [
      [0, 1],
      [1, 2],
      [1, 3],
    ]),
    discovery:
      'The 2 tells you which carbon holds the OH.',
  },
  {
    title: 'Take a side road',
    target: '2-methylpropane',
    prompt: 'Give one carbon three neighbors.',
    hint: 'Select one carbon. Tap the C dish three times.',
    goal: structure('CCCC', [
      [0, 1],
      [1, 2],
      [1, 3],
    ]),
    discovery:
      'Three in a row. The fourth carbon branches off the middle.',
  },
  {
    title: 'Put it together',
    target: '2-methylpropan-1-ol',
    prompt: 'Put OH on a tip of the branch.',
    hint: 'Join three carbons to one center. Add OH to a tip.',
    goal: structure('CCCCO', [
      [0, 1],
      [1, 2],
      [1, 3],
      [0, 4],
    ]),
    discovery:
      'One name records both the branch and the OH position.',
  },
].map((challenge) => ({ ...challenge, key: structureKey(challenge.goal) }))

export function isUnlocked(task: number, completed: number[]) {
  return (
    Number.isInteger(task) &&
    task >= 0 &&
    task < challenges.length &&
    challenges.slice(0, task).every((_, index) => completed.includes(index))
  )
}
