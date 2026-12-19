import { has, spot, type Point, type Save } from './types.ts'

type Page = {
  at: Point
  angle: number
  title: string
  text: string
  lift: string
  line: string
}
export const pages: Partial<Record<number, Page>> = {
  2: {
    at: [3.69, 2.74],
    angle: -1.19,
    title: 'Stud marks',
    text: 'Each time he missed, he moved the goal. By the last kick he was playing on his own side of the line. A scrap of the programme is pressed into the turf.',
    lift: 'Brush off the grass',
    line: 'Half time. I stopped the clock. I thought they needed longer to get out.',
  },
  3: {
    at: [3.26, 4.87],
    angle: 0.65,
    title: 'Carbon copy',
    text: 'A footprint over a purple rectangle. The top sheet is gone, but whoever signed it pressed hard enough to leave a second letter.',
    lift: 'Shade in the impression',
    line: 'I bought twelve seconds. I held the gate. Nobody came through from my side.',
  },
  4: {
    at: [2.66, 1.58],
    angle: 1.86,
    title: 'Wet ticket',
    text: 'An orange ticket floats in a puddle of fresh water. A return, punched twice in the same place. Something is written under the salt.',
    lift: 'Float the salt away',
    line: 'The boat came back with a warm seat and no one in it. The cat saw someone.',
  },
  5: {
    at: [3.53, 3.33],
    angle: -0.79,
    title: 'An unsent reply',
    text: 'They offered him a job, too. Night shift, work from home. The entire second page has been blotted out.',
    lift: 'Read the blotter backwards',
    line: 'I meant to ask for someone to cover me. I wrote that I could manage.',
  },
  6: {
    at: [3.35, 5.77],
    angle: -1.92,
    title: 'A torn cuff',
    text: 'A strip of cloth, the colour of your sleeve. Someone kept count here with a needle. The little holes make letters when you hold them against the window.',
    lift: 'Hold the cuff to the sky',
    line: 'The little one fell asleep against my arm. I cut the sleeve off so I could go.',
  },
  7: {
    at: [-1.49, 1.06],
    angle: 1.29,
    title: 'A fogged slide',
    text: 'Two fingerprints on either side of a glass slip. One is yours. Tiny strokes run between the whorls.',
    lift: 'Breathe on the glass',
    line: 'To the man above the water. If you read this, keep your light out. Please.',
  },
}

export function foundPages(s: Save) {
  return Object.keys(pages)
    .map(Number)
    .filter((n) => has(s, 'copy-' + n))
}
export function imprint(s: Save) {
  const page = pages[s.chapter]
  if (!page || s.flame || !has(s, 'joined')) return
  const { title, at, text, lift, line } = page
  const flag = 'copy-' + s.chapter
  const read = has(s, flag)
  return spot(
    'print-' + s.chapter,
    title,
    ...at,
    0.38,
    0.24,
    read ? '“' + line + '”' : text,
    ...(read
      ? []
      : [
          {
            label: lift,
            flag,
            line: '“' + line + '”',
            speaker: 'Copied by moonlight',
          },
        ]),
  )
}
