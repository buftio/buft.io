import {
  BookOpen,
  Briefcase,
  ChevronRight,
  Compass,
  Flame,
  Hand,
  HelpCircle,
  Map,
  Moon,
  Settings2,
  UsersRound,
} from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { has, number, owns, safe } from './story/types'
import type { Props } from './game'
import { scenes } from './story/beats'
import { Atlas } from './atlas'
import { Night } from './night'
import { Panels } from './panels'
import { Decide } from './ending'
import { Notebook } from './book/notebook'

const numbers = [
  'Prologue',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'Epilogue',
]
function Clock({ run }: Props) {
  const s = run.view.save
  const off = Math.min(
    9,
    s.chapter +
      (has(s, 'patient') ? 1 : 0) +
      (has(s, 'shore') && s.chapter === 0 ? 1 : 0),
  )
  const open = s.doors.filter(Boolean).length
  const count =
    9 -
    off +
    (off === 8 ? ' fire left' : ' fires left') +
    ' · ' +
    open +
    (open === 1 ? ' open door' : ' open doors')
  return (
    <div className="mv-clock" title={count} aria-label={count}>
      {Array.from({ length: 9 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 18 18"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          data-lit={i >= off}
          data-door={s.doors[i]}
        >
          <path
            d="M9 14Q2 7 9 1Q16 7 9 14Z"
            fill="currentColor"
            fillOpacity=".6"
          />
          <path d="M9 14Q2 13 1 6Q8 7 9 14Q10 7 17 6Q16 13 9 14Z" />
          <path className="mv-echo" d="M5 16h8" />
        </svg>
      ))}
    </div>
  )
}
function Tool({
  name,
  shortcut,
  icon,
  action,
  lit = false,
}: {
  name: string
  shortcut: string
  icon: ReactNode
  action: () => void
  lit?: boolean
}) {
  return (
    <button
      type="button"
      className="mv-tool"
      onClick={action}
      aria-label={name}
      title={name + '  [' + shortcut + ']'}
      data-on={lit}
    >
      {icon}
      <kbd>{shortcut}</kbd>
      <span>{name}</span>
    </button>
  )
}
function Handles({ run }: Props) {
  const { save, near } = run.view
  const active = run.area.task.targets
  return (
    <div className="mv-points">
      {run.area.spots
        .filter((o) => !o.hidden)
        .map((o) => (
          <button
            key={o.id}
            className="mv-marker"
            id={'mv-' + o.id}
            data-active={active.includes(o.id)}
            data-imprint={
              (o.id.startsWith('print-') &&
                !has(save, 'copy-' + save.chapter)) ||
              undefined
            }
            data-visited={has(save, 'seen-' + o.id)}
            data-near={o.id === near}
            onClick={() => run.seek(o.id)}
            aria-label={o.label}
          >
            <i />
            <span>{o.label}</span>
          </button>
        ))}
    </div>
  )
}
function Caption({ run }: Props) {
  const line = useRef<HTMLParagraphElement>(null)
  const beat = run.view.beat!
  useEffect(() => {
    const tick = () => {
      if (!line.current) return
      const t = run.beatTime
      const text =
        beat === 'twin'
          ? run.view.shot < 3
            ? run.view.shot === 0
              ? '“Put it out. Just once.”'
              : ''
            : t < 6.42
              ? scenes.twin.caption
              : t < 10.87
                ? '“I never blinked. Ten years. Then once.”'
                : 'The voice telling the story was coming from my mouth.'
          : beat === 'cake' && t > 4
            ? 'One shortcake. Eight plates. Enough for the journey, too.'
            : beat === 'maw' && t > 3.3
              ? 'Then we looked away.'
              : beat === 'ring' && t > 3.63
                ? 'The guard stands watch. The Eye is closed.'
                : scenes[beat].caption
      if (line.current.textContent !== text) line.current.textContent = text
    }
    tick()
    const id = setInterval(tick, 100)
    return () => clearInterval(id)
  }, [beat, run])
  return <p ref={line}>{beat === 'twin' ? '' : scenes[beat].caption}</p>
}

export function Hud({ run }: Props) {
  const { save, note, failedSave, near } = run.view
  const c = save.chapter,
    area = run.area
  const beat = run.view.beat
  if (beat)
    return (
      <div
        className="mv-filmbeat"
        data-hush={beat === 'twin' && run.view.shot === 2}
      >
        <Caption run={run} />
        <button onClick={() => run.skip()}>Skip scene</button>
      </div>
    )
  const nearby = area.spots.find((o) => o.id === near)
  return (
    <>
      <div className="mv-vignette" />
      <header className="mv-objective">
        <div className="mv-label">
          {numbers[c]} <b>✧</b> {area.place}
        </div>
        <h2>{area.title}</h2>
        <button onClick={() => run.open('map')} title="View map and clues">
          <i />
          {area.task.goal}
          <ChevronRight size={14} />
        </button>
      </header>
      <div className="mv-status">
        <div className="mv-count">
          <div>
            <UsersRound size={16} />
            <strong>{safe(save).toLocaleString('en')}</strong> villagers safe
          </div>
          <Clock run={run} />
        </div>
        <button
          className="mv-round"
          onClick={() => run.open('settings')}
          aria-label="Settings"
        >
          <Settings2 />
        </button>
      </div>
      {!run.view.panel &&
        (run.map ? <Atlas run={run} /> : <Handles run={run} />)}
      {c === 3 && number(save, 'toll') > 0 && (
        <output className="mv-timer">Customs · {number(save, 'toll')} s</output>
      )}
      <div className="mv-corner">
        <button
          className="mv-round"
          onClick={() => run.open('help')}
          title="Controls"
          aria-label="Controls"
        >
          <HelpCircle />
        </button>
        <span>
          {failedSave
            ? 'Saving unavailable'
            : !has(save, 'fire')
              ? 'Click to walk  ·  Drag to turn  ·  Scroll to zoom'
              : ''}
        </span>
      </div>
      <div className="mv-belt">
        <Tool
          name="Map"
          shortcut="M"
          icon={<Map />}
          action={() => run.open('map')}
        />
        <Tool
          name="Notebook"
          shortcut="J"
          icon={<BookOpen />}
          action={() => run.open('notes')}
        />
        <Tool
          name="Satchel"
          shortcut="I"
          icon={<Briefcase />}
          action={() => run.open('pack')}
        />
        {owns(save, 'Paper lantern') && (
          <>
            <div className="mv-divider" />
            <Tool
              name="Light"
              shortcut="1"
              lit={save.flame}
              icon={<Flame />}
              action={() => run.light(true)}
            />
            {has(save, 'joined') && (
              <Tool
                name="Snuff"
                shortcut="2"
                lit={!save.flame}
                icon={<Moon />}
                action={() => run.light(false)}
              />
            )}
          </>
        )}
      </div>
      {nearby && (
        <button className="mv-near" onClick={() => run.inspect(nearby)}>
          <Hand size={17} />
          {nearby.label}
          <kbd>F</kbd>
        </button>
      )}
      {note && (
        <output className="mv-toast">
          {note.speaker && <small className="mv-label">{note.speaker}</small>}
          {note.line}
        </output>
      )}
    </>
  )
}
export function Windows({ run }: Props) {
  const { selected, panel } = run.view
  const sheet = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = sheet.current
    d?.showModal()
    return () => d?.close()
  }, [])
  return (
    <dialog
      ref={sheet}
      className="mv-window"
      data-panel={panel}
      aria-label={selected?.label ?? panel}
      onCancel={(e) => {
        e.preventDefault()
        run.close()
      }}
    >
      <form method="dialog" className="mv-veil">
        <button
          aria-label="Return to game"
          onClick={(e) => {
            e.preventDefault()
            run.close()
          }}
          tabIndex={-1}
        />
      </form>
      {panel === 'choice' ? (
        <Decide run={run} />
      ) : panel === 'encounter' ? (
        <Night run={run} />
      ) : panel === 'inspect' && selected ? (
        <section className="mv-sheet mv-dialogue">
          <div className="mv-label">
            <Compass size={15} />
            {selected.speaker ?? run.area.place}
          </div>
          <h2>{selected.speaker ?? selected.label}</h2>
          <p>{selected.text}</p>
          <footer>
            {selected.options.map((option) => (
              <button
                className="mv-gold"
                key={option.label}
                onClick={() => run.act(option)}
              >
                {option.label}
                <ChevronRight size={16} />
              </button>
            ))}
            <button className="mv-subtle" onClick={() => run.close()}>
              {selected.options.length ? 'Step back' : 'Continue'}
            </button>
          </footer>
        </section>
      ) : panel === 'book' || panel === 'notes' ? (
        <Notebook run={run} />
      ) : (
        <Panels run={run} />
      )}
    </dialog>
  )
}
