import {
  AlarmClock,
  ChevronRight,
  Flame,
  HandHeart,
  SkipForward,
  X,
} from 'lucide-react'
import { SmallBoard } from './book/lens'
import { choices, epilogues } from './story/lake'
import { has, owns, safe } from './story/types'
import type { Props } from './game'

export function Decide({ run }: Props) {
  const s = run.view.save
  const { open, wall, turns } = choices(s)
  const cue = (pitch: number) => ({
    onPointerEnter: (event: React.PointerEvent<HTMLButtonElement>) => {
      if (!event.currentTarget.disabled && event.pointerType === 'mouse')
        run.music.tone(pitch, 0.043, 0.58)
    },
    onFocus: (event: React.FocusEvent<HTMLButtonElement>) => {
      if (event.currentTarget.matches(':focus-visible'))
        run.music.tone(pitch, 0.043, 0.58)
    },
  })
  return (
    <section className="mv-sheet mv-decide">
      <button
        className="mv-close"
        aria-label="Close"
        onClick={() => run.close()}
      >
        <X size={18} />
      </button>
      <div className="mv-label">The last light</div>
      <h2>Who will watch?</h2>
      <p>
        {open === 1 ? 'One open door' : open + ' open doors'} ·{' '}
        {safe(s).toLocaleString('en-US')} villagers safe
      </p>
      <div className="mv-choice">
        <button {...cue(293.66)} onClick={() => run.end('watch')}>
          <AlarmClock />
          <b>Keep the fire</b>
          <span>Sit down on the stone. Watch all nine fires yourself.</span>
        </button>
        <button {...cue(220)} disabled={!wall} onClick={() => run.end('wall')}>
          <Flame />
          <b>Bank it under the jar</b>
          <span>
            {wall
              ? 'Seal the last way through. The Blight cannot cross.'
              : !owns(s, 'Glass jar')
                ? 'The jar stayed at the Bubble Bazaar.'
                : 'The glass only holds if all nine doors are shut.'}
          </span>
        </button>
        <button
          {...cue(440)}
          disabled={!turns}
          onClick={() => run.end('turns')}
        >
          <HandHeart />
          <b>Give the fire away</b>
          <span>
            {turns
              ? 'Let them take the Mark through every open door. One lantern goes home with him.'
              : 'Every way back to the other worlds is shut.'}
          </span>
        </button>
      </div>
    </section>
  )
}
const sealed = [
  'He banked the last fire under glass.',
  'Sand where the rug had been.',
  'The moth stayed on its lamp.',
  'Nothing came in. Nothing came out.',
]
function lines(n: number) {
  return [
    'We passed the fire from hand to hand.',
    'Wick went with Pip.',
    'I took a lantern home.',
    'Through the only door we had never shut.',
    n === 1
      ? 'One fire on your lake. One on mine.'
      : n + ' fires on your lake. ' + n + ' on mine.',
    'At first light, a fish jumped.',
    'He had kept his place for ten years.',
    'For the first time, he slept.',
    'The little man made room for one more.',
  ]
}
export function Ending({ run }: Props) {
  const { curtain, save, shot } = run.view
  const outcome = save.ending!
  const story = epilogues[outcome]
  const shared = outcome === 'turns'
  const { open } = choices(save)
  if (curtain === 'roll')
    return (
      <section className="mv-credits" data-credits="roll">
        <div className="mv-label">Someone Always Blinks</div>
        <h2>{story.line}</h2>
        <p>From the lake at buft.io</p>
        <small>
          Glite · Sperasoft · Kontur · MarketData · Yandex
          <br />
          Quantori · Lumiprobe · EPAM · AKTS
        </small>
        <button className="mv-skip mv-label" onClick={() => run.skip()}>
          Skip credits <SkipForward size={15} />
        </button>
      </section>
    )
  if (curtain === 'done')
    return (
      <section className="mv-finale" data-credits="done">
        <div className="mv-label">Someone Always Blinks · {story.name}</div>
        <h2>{shared ? 'You can blink now.' : story.line}</h2>
        <div className="mv-closing">
          <p>
            {shared ? open * 2 : outcome === 'wall' ? 9 : 0} fires ·{' '}
            {safe(save).toLocaleString('en-US')} villagers safe
          </p>
          {has(save, 'pig') && <p>One empty place at the table.</p>}
          <button className="mv-gold" onClick={() => run.start(true)}>
            Return to the fire <ChevronRight size={16} />
          </button>
          <button className="mv-subtle" onClick={() => run.title()}>
            Title screen
          </button>
        </div>
      </section>
    )
  return (
    <div className="mv-resolution" data-scene={shot} data-ending={outcome}>
      {shared && shot === 8 && (
        <div className="mv-last-lens">
          <SmallBoard lit={[0, 1, 2, 3, 4]} traveller={3} chair />
        </div>
      )}
      <p aria-live="polite" key={shot}>
        {(shared ? lines(open) : sealed)[shot]}
      </p>
      <button className="mv-skip mv-label" onClick={() => run.skip()}>
        Skip ending <SkipForward size={14} />
      </button>
    </div>
  )
}
