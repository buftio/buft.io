import { useLayoutEffect, useRef, useState } from 'react'
import { reactions, reactTo } from '../desk/reaction'
import '../desk/hiring.css'
import { FileCheck, Stamp } from 'lucide-react'
import { candidates, vacancy, type Evidence } from '@/lib/hiring/candidates'
import { gameReducer } from '@/lib/hiring/game'
import {
  checkProof,
  interview,
  fileIndex,
  remaining,
  reviewFile,
} from '../story/desk'
import { has, number } from '../story/types'
import type { Props } from '../game'

function Photo({ index }: { index: number }) {
  return (
    <div
      className="mv-portrait"
      aria-hidden
      style={{
        backgroundPositionX: (100 * index) / (candidates.length - 1) + '%',
      }}
    />
  )
}
const actions = [
  'Interview',
  'Ask about the project',
  'Run the check',
  'Ask for documents',
]
const labels = ['Stack', 'Project', 'Record', 'Register']
function doubt(run: Props['run']) {
  reactTo(run, 'doubt')
  run.music.rustle(524, 0.16, 0.24)
  run.music.tone(185, 0.084, 0.28)
  run.music.tone(139, 0.083, 0.24, 0.11)
}

function Interview({ run }: Props) {
  const s = run.view.save
  const index = fileIndex(s),
    round = number(s, 'round'),
    c = candidates[index]
  const [choice, pick] = useState<Evidence>()
  const [keep, select] = useState<boolean>()
  const [note, say] = useState('')
  const [correct, setCorrect] = useState(false)
  const sheet = useRef<HTMLDivElement>(null)
  const verdict = useRef<HTMLParagraphElement>(null)
  useLayoutEffect(() => {
    sheet.current?.scrollIntoView({ block: 'nearest' })
    reactions.delete(run)
  }, [run])
  useLayoutEffect(() => {
    if (note) verdict.current?.scrollIntoView({ block: 'nearest' })
  }, [note])
  const next = () => {
    run.apply({ work: { round: round + 1 } })
    run.music.rustle(round === 3 ? 1450 : 820)
    reactTo(run, round === 2 ? 'read' : 'answer')
    pick(undefined)
    select(undefined)
    say('')
  }
  const tryStamp = () => {
    if (!choice || keep === undefined) return
    const failed = checkProof(index, round, choice, keep)
    say(failed)
    if (failed) doubt(run)
    else {
      reactTo(run, 'leave')
      setCorrect(true)
      run.music.tone(160, 0.17, 0.166)
      run.music.bell(keep ? 6 : 3, 1.2)
    }
  }
  const file = () => {
    run.music.rustle(1300, 0.21, 0.39)
    run.apply({ work: { file: index + 1, round: 0 } })
    if (index === candidates.length - 1) {
      run.close()
      run.notice('Two references hold. Two chairs by the window.')
    }
  }
  const records = interview.slice(0, round)
  return (
    <div className="mv-dossier" ref={sheet}>
      <div className="mv-label">
        File {index + 1} / {candidates.length} · asks {c.ask}
      </div>
      <div className="mv-profile">
        <Photo index={index} />
        <div>
          <h3>{c.name}</h3>
          <strong>
            {c.role} · {c.years} yr
          </strong>
          <p>{c.tags.join(' · ')}</p>
        </div>
      </div>
      {correct ? (
        <>
          <output className="mv-seal" data-kept={keep}>
            {keep ? 'Shortlist' : 'Referred'}
          </output>
          <p>{c.review}</p>
          <button className="mv-ink" onClick={file}>
            {index === candidates.length - 1
              ? 'Return to the chairs'
              : 'Next file'}
          </button>
        </>
      ) : (
        <>
          <p className="mv-criteria">
            Needed · 3+ years across React, TypeScript, Python and PostgreSQL.
            One individual role, up to 120 credits per seat.
          </p>
          {!round && <p>“{c.intro}”</p>}
          {round >= 3 && (
            <p>
              <b>Pick the note that proves your decision.</b>
            </p>
          )}
          <div className="mv-evidence">
            {records.map((key, i) => (
              <button
                key={key}
                aria-label={'Cite ' + labels[i]}
                disabled={round < 3}
                aria-pressed={choice === key}
                data-picked={choice === key}
                onClick={() => {
                  run.music.rustle(1560, 0.105, 0.16)
                  reactTo(run, 'read')
                  pick(key)
                  say('')
                }}
              >
                <span>{labels[i]}</span>
                {c.evidence[key]}
              </button>
            ))}
          </div>
          {round < 3 ? (
            <button className="mv-ink" onClick={next}>
              {actions[round]}
            </button>
          ) : (
            <>
              {round === 3 && (
                <button className="mv-rub" onClick={next}>
                  {actions[round]}
                </button>
              )}
              <div className="mv-row">
                <div className="mv-picks">
                  <button
                    aria-pressed={keep === true}
                    data-picked={keep === true}
                    onClick={() => {
                      run.music.tone(394, 0.065, 0.17)
                      select(true)
                      say('')
                    }}
                  >
                    Shortlist
                  </button>
                  <button
                    aria-pressed={keep === false}
                    data-picked={keep === false}
                    onClick={() => {
                      run.music.tone(394, 0.065, 0.17)
                      select(false)
                      say('')
                    }}
                  >
                    Pass
                  </button>
                </div>
                <button
                  className="mv-ink"
                  disabled={!choice || keep === undefined}
                  onClick={tryStamp}
                >
                  <Stamp size={16} />
                  Test decision
                </button>
              </div>
              {note && (
                <p ref={verdict} aria-live="polite" className="mv-verdict">
                  {note}
                </p>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}

function Offer({ run }: Props) {
  const s = run.view.save,
    index = candidates.findIndex((c) => c.id === s.work.hire)
  const c = candidates[index],
    key = 'pay-' + c.id
  const money = remaining(s) + number(s, key)
  const [price, set] = useState(Math.min(vacancy.cap, c.ask))
  const [note, say] = useState('')
  const [ok, agree] = useState(false)
  const test = () => {
    if (price > money) {
      doubt(run)
      say(
        'There are only ' +
          money +
          ' credits left. You can revisit the other offer.',
      )
      return
    }
    const g = gameReducer(reviewFile(index, 4), {
      type: 'offer',
      salary: price,
    })
    const f = g.files[index]
    agree(!!f.agreed)
    say(f.reply)
    if (f.agreed) {
      reactTo(run, 'agree')
      run.music.bell(5, 0.84)
    } else doubt(run)
  }
  const hire = () => {
    run.apply({ flag: c.id, work: { [key]: price } })
    if (!has(s, 'aiko') && !has(s, 'samuel')) {
      run.scene('hire')
      return
    }
    run.music.bell(6)
    run.close()
    run.notice(
      c.name +
        ' joins the watch. ' +
        remaining(run.view.save) +
        ' credits remain.',
    )
  }
  return (
    <>
      <div className="mv-label">Salary · {money} available</div>
      <div className="mv-profile">
        <Photo index={index} />
        <div>
          <h3>{c.name}</h3>
          <p>
            {c.id === 'aiko'
              ? 'Reads the contours of a binding site.'
              : 'Finds faster routes for the whole party.'}
          </p>
        </div>
      </div>
      <p>
        Asking {c.ask}. Each seat is capped at {vacancy.cap}. Samuel needs 105.
        Aiko is open to negotiation.
      </p>
      <h4>Offer per month</h4>
      <div className="mv-picks">
        {[100, 105, 110, 115, 120].map((v) => (
          <button
            aria-pressed={price === v}
            data-picked={price === v}
            key={v}
            onClick={() => {
              run.music.tone(320 + (v - 100) * 6, 0.057, 0.193)
              set(v)
              agree(false)
              say('')
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <p className="mv-verdict" aria-live="polite">
        {note}
      </p>
      {ok ? (
        <button className="mv-ink" onClick={hire}>
          <FileCheck size={16} />
          {has(s, c.id) ? 'Amend offer' : 'Hire ' + c.name.split(' ')[0]}
        </button>
      ) : (
        <button className="mv-ink" onClick={test}>
          Make an offer
        </button>
      )}
    </>
  )
}
export function Hiring({ run }: Props) {
  useLayoutEffect(
    () => () => {
      reactions.delete(run)
    },
    [run],
  )
  const n = number(run.view.save, 'file')
  return n < candidates.length ? (
    <Interview key={n} run={run} />
  ) : (
    <Offer run={run} />
  )
}
