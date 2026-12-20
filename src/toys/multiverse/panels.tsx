import { useState } from 'react'
import {
  BookOpen,
  Compass,
  DoorClosed,
  DoorOpen,
  Flame,
  PackageOpen,
  Settings2,
  X,
} from 'lucide-react'
import type { Props } from './game'
import { Atlas } from './atlas'
import { has, owns, panes, type Quality } from './story/types'

const supplies: Record<string, [string, string]> = {
  'Paper lantern': [
    'Wick’s taper lights the flame. Each discovery lasts in its own pane.',
    'fire',
  ],
  'Order slip': ['Something sweet. A guest. Ask them to stay.', 'tutor'],
  'Four beads': [
    'The juggler gave you three carbon beads and one red OH.',
    'beads',
  ],
  'Glass pin': ['A little red mount for the loupe.', 'lens'],
  'Marked slide': [
    'A warning someone drew from the other side of the lens.',
    'compare',
  ],
  'Double receipt': [
    'One fare per passage. Boat 09 arrived twice at 11:57.',
    'ledger',
  ],
  'Glass jar': [
    'Three buttons. It could cover the fire, if every door were shut.',
    'coals',
  ],
  'Crystal crown': ['The Queen lends the first light.', 'campaign'],
  'The Mark': ['A pattern seen without an eye overhead.', 'loom'],
  'Paid invoice': ['Two signatures on the same line.', 'loom'],
  'Magenta thread': ['Someone still lives here.', 'loom'],
  'Woven net': ['Nine diamonds in one current.', 'coals'],
  'A last slice': ['A little paper parcel tied up in string.', 'coals'],
  'Seventh file': ['Sealed at the hiring desk.', 'seal'],
  'Land survey': ['There is a blank in the register.', 'clerk'],
  'Blank form': ['The banks take turns making a seal.', 'belts'],
  'Three seals': ['Waiting for the stamp of the red office.', 'stamp'],
  'One gold': ['Twelve seconds of spring tension.', 'toll'],
  'Common form': ['Every clerk can read this sign.', 'mint'],
  'Match ball': ['One kick left. Try the ghost first.', 'editor'],
  'Boot hook': ['This one reaches the high seats.', 'net'],
  'Brass whistle': ['The clapper came loose when the lamps woke up.', ''],
  Dictionary: ['The last entry is “stay”. The same hand wrote it twice.', ''],
  'Rug thread': ['A gold strand, just long enough to mend a cord.', 'lamp'],
}
function Gear({ run }: Props) {
  const s = run.view.save
  return (
    <div className="mv-items">
      {s.pack.length === 0 && <p>You have two empty hands.</p>}
      {s.pack.map((item) => {
        const [detail, target] = supplies[item] ?? [
          'Kept for the crossing.',
          '',
        ]
        const lantern = item === 'Paper lantern'
        const use = run.area.spots.find((o) => o.id === target)
        return (
          <div key={item} className="mv-item">
            <div>
              <strong>{item}</strong>
              <p>{detail}</p>
              {lantern && (
                <small>
                  {panes(s)} of 9 panes · {s.flame ? 'Burning' : 'Dark'}
                </small>
              )}
            </div>
            {lantern && has(s, 'wick') ? (
              <button
                className="mv-action"
                onClick={() => {
                  run.close()
                  run.light(!s.flame)
                }}
              >
                {s.flame ? 'Snuff' : 'Light'}
              </button>
            ) : (
              use && (
                <button className="mv-action" onClick={() => run.seek(target)}>
                  Use at {use.label}
                </button>
              )
            )}
          </div>
        )
      })}
    </div>
  )
}
function Route({ run }: Props) {
  const [clue, setClue] = useState(false)
  const { task } = run.area
  return (
    <>
      <h3>{task.goal}</h3>
      <Atlas run={run} />
      <button className="mv-subtle" onClick={() => setClue(!clue)}>
        {clue ? 'Fold the clue' : 'Read a clue'}
      </button>
      {clue && <p className="mv-clue">{task.hint}</p>}
    </>
  )
}
function Settings({ run }: Props) {
  const { settings, mode, flat, failedSave } = run.view
  return (
    <>
      <label className="mv-setting">
        Sound{' '}
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(settings.volume * 100)}
          onChange={(e) => {
            run.music.wake(settings.volume)
            run.settings({ volume: Number(e.target.value) / 100 })
          }}
          onPointerUp={() => run.music.bell(3, 0.77)}
        />
      </label>
      <label className="mv-setting">
        Quality{' '}
        <select
          disabled={flat}
          value={flat ? 'map' : settings.quality}
          onChange={(e) => run.settings({ quality: e.target.value as Quality })}
        >
          <option value="auto">Automatic</option>
          <option value="high">Full light</option>
          <option value="low">Lightweight</option>
          <option value="map">Illustrated map</option>
        </select>
      </label>
      <label className="mv-setting">
        Reduce motion
        <input
          type="checkbox"
          checked={settings.reduced}
          onChange={(e) => run.settings({ reduced: e.target.checked })}
        />
      </label>
      <p className="mv-fine">
        {failedSave
          ? 'This browser cannot save progress.'
          : flat
            ? '3D is unavailable. Continue using the illustrated map.'
            : 'Progress is saved in this browser.'}
      </p>
      <footer>
        <button className="mv-gold" onClick={() => run.close()}>
          Return
        </button>
        <button className="mv-subtle" onClick={() => run.open('help')}>
          Controls
        </button>
        {mode !== 'title' && (
          <button className="mv-subtle" onClick={() => run.title()}>
            Title screen
          </button>
        )}
      </footer>
    </>
  )
}
const travelers = [
  '',
  'The little baker can send supper to the pitch.',
  'A stray ball may roll into customs.',
  'The new form can reach the harbor.',
  'A moth can follow the light to the desk.',
  'The night shift can send word to the ward.',
  'A redstart can follow the glass bells.',
  'A bead may drop through the lens.',
  'Even the child in the mask can go to the feast.',
  'The mill can send its lanterns home.',
]
function Door({ run }: Props) {
  const s = run.view.save
  const open = s.doors.filter(Boolean).length
  const consequence =
    s.chapter <= 5
      ? 'The Blight follows every open road. Each one brings another attack on the ward.'
      : !open && owns(s, 'Glass jar')
        ? 'The jar will only hold with all nine doors shut.'
        : 'Only an open road can carry a light back here.'
  return (
    <>
      <p>{run.area.finding}</p>
      <div className="mv-choice">
        <button onClick={() => run.cross(true)}>
          <DoorOpen />
          <b>Leave it open</b>
          <span>{travelers[s.chapter]}</span>
        </button>
        <button onClick={() => run.cross(false)}>
          <DoorClosed />
          <b>Shut the door</b>
          <span>The Blight loses a beat. The way back closes.</span>
        </button>
      </div>
      <p className="mv-fine">{consequence}</p>
    </>
  )
}
function Help({ run }: Props) {
  return (
    <>
      <p>
        Click a light or a patch of ground to walk. The gold diamond marks the
        next lead. Use the map to find anything out of sight.
      </p>
      <dl className="mv-keys">
        <dt>Walk</dt>
        <dd>W A S D or arrows</dd>
        <dt>Inspect nearby</dt>
        <dd>F</dd>
        <dt>Turn and tilt</dt>
        <dd>Drag · Q and E</dd>
        <dt>Zoom</dt>
        <dd>Scroll, pinch or + / −</dd>
        <dt>Light · Snuff</dt>
        <dd>1 · 2</dd>
        <dt>Map · Notebook · Satchel</dt>
        <dd>M · J · I</dd>
        <dt>Pause · Back</dt>
        <dd>Esc</dd>
      </dl>
      <button className="mv-gold" onClick={() => run.close()}>
        Got it
      </button>
    </>
  )
}
export function Panels({ run }: Props) {
  const { panel } = run.view
  const [title, Icon] =
    panel === 'pack'
      ? (['Satchel', PackageOpen] as const)
      : panel === 'map'
        ? ([run.area.title, Compass] as const)
        : panel === 'door'
          ? (['What follows you?', DoorOpen] as const)
          : panel === 'settings'
            ? (['Settings', Settings2] as const)
            : panel === 'restart'
              ? (['Begin again?', Flame] as const)
              : (['How to play', BookOpen] as const)
  return (
    <section className="mv-sheet">
      <div className="mv-label">
        <Icon size={16} />
        {panel === 'door'
          ? 'A finding · ' + run.area.place
          : 'Someone Always Blinks'}
      </div>
      <h2>{title}</h2>
      <button
        className="mv-close"
        aria-label="Close"
        onClick={() => run.close()}
      >
        <X size={20} />
      </button>
      {panel === 'pack' ? (
        <Gear run={run} />
      ) : panel === 'map' ? (
        <Route run={run} />
      ) : panel === 'settings' ? (
        <Settings run={run} />
      ) : panel === 'door' ? (
        <Door run={run} />
      ) : panel === 'restart' ? (
        <>
          <p>Your next watch will replace the saved journey.</p>
          <footer>
            <button className="mv-gold" onClick={() => run.start()}>
              Begin again
            </button>
            <button className="mv-subtle" onClick={() => run.close()}>
              Keep my save
            </button>
          </footer>
        </>
      ) : (
        <Help run={run} />
      )}
    </section>
  )
}
