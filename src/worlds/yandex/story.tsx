'use client'

import type { StoryProps } from '../../components/project-dialog'
import { useGameProgress } from '../../components/use-game-progress'

import '@/worlds/yandex/yandex.css'
import '@/worlds/yandex/yandex-flow.css'
import '@/worlds/yandex/yandex-inbox.css'
import '@/worlds/yandex/yandex-responsive.css'

import HiringOffice from './office'
import { DeskAir } from './desk-air'
import { useReducer, useRef, useEffect, useState } from 'react'
import {
  Users,
  Coins,
  ClipboardCheck,
  FastForward,
  LampDesk,
  ChevronRight,
} from 'lucide-react'
import { SceneBoundary } from '../../components/scene-boundary'
import { Passage } from '../../components/paths/passage'
import { bringCatToOffice, remember } from '../../components/paths/memory'
import { candidates, evidenceNames, vacancy, type Evidence } from './candidates'
import {
  gameReducer,
  hiringStep,
  hires,
  initialGame,
  revealed,
  results,
  salaryUsed,
  type Action,
} from './game'
import { VacancyBrief } from './inbox'
import { CandidateFile, DeskTools, Vacancy } from './papers'
import { DayReview, Receipt } from './review'
import type { OfficeStage } from './office'

type Phase = 'brief' | 'arriving' | 'file'
const steps = {
  technical: 'Ask about code',
  project: 'Ask about work',
  security: 'Check records',
  clarify: 'Follow up',
  salary: 'Talk salary',
}

export default function YandexStory({ reduced, onReady }: StoryProps) {
  const [lit, setLit] = useState(true)
  const [game, dispatch] = useReducer(gameReducer, undefined, () =>
    initialGame(),
  )
  const [stage, setStage] = useState<OfficeStage>('review')
  const [phase, setPhase] = useState<Phase>('brief')
  const [said, setSaid] = useState<Evidence | null>(null)
  const [sceneFailed, setSceneFailed] = useState(false)
  const finished = game.finished
  const inOffice = phase !== 'brief'
  useGameProgress(
    'yandex',
    phase !== 'brief',
    finished ? (results(game).perfect ? 'won' : 'lost') : null,
  )
  const hour = finished ? 6 : game.order.indexOf(game.current)
  const paper = useRef<HTMLDivElement>(null)
  useEffect(bringCatToOffice, [])
  const cat = useRef<HTMLButtonElement>(null)
  const observatory = useRef<HTMLAnchorElement>(null)
  const harbor = useRef<HTMLAnchorElement>(null)
  const air = useRef<HTMLDivElement>(null)
  const desk = useRef<HTMLDivElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const story = useRef<HTMLElement>(null)
  const file = game.files[game.current]
  const candidate = candidates[game.current]
  const first = candidate.name.split(' ')[0]
  const hired = game.order.filter(
    (index) => game.files[index].decision?.kind === 'hire',
  )
  const step = hiringStep(game)
  const target = game.checks ? step?.target : null
  const instant = reduced || sceneFailed
  const scroll = reduced ? 'instant' : 'smooth'
  const goTo = (selector: string) => {
    const item = paper.current?.querySelector<HTMLElement>(selector)
    item?.focus({ preventScroll: true })
    item?.scrollIntoView({ block: 'center', behavior: scroll })
  }
  const call = () => {
    setSaid(null)
    setStage('review')
    setPhase(instant ? 'file' : 'arriving')
    story.current?.scrollIntoView({ behavior: scroll, block: 'start' })
  }
  const act = (action: Action) => {
    dispatch(action)
    if (action.type === 'check') {
      setStage(
        action.check === 'security' || action.check === 'clarify'
          ? 'security'
          : 'interview',
      )
      setSaid(action.check)
    }
    if (action.type === 'offer') {
      setStage(action.salary >= candidate.floor ? 'offer' : 'counter')
      setSaid('salary')
    }
    if (action.type === 'decide') {
      setSaid(null)
      setStage(action.kind === 'hire' ? 'hired' : 'rejected')
    }
    if (action.type === 'next' || action.type === 'restart') call()
  }
  useEffect(() => {
    if (!said) return
    const note = paper.current?.querySelector<HTMLInputElement>(
      `input[value="${said}"]`,
    )
    note?.focus({ preventScroll: true })
    note
      ?.closest('label')
      ?.scrollIntoView({ block: 'nearest', behavior: scroll })
  }, [said, file.reply, scroll])
  useEffect(() => {
    if (!file.decision) return
    if (
      file.decision.kind === 'hire' &&
      (candidate.id === 'aiko' || candidate.id === 'samuel')
    )
      remember(candidate.id)
    feedback.current?.querySelector('h2')?.focus({ preventScroll: true })
    story.current?.scrollIntoView({ block: 'start', behavior: scroll })
  }, [candidate.id, file.decision, scroll])
  useEffect(() => {
    const heading = finished
      ? desk.current?.querySelector<HTMLElement>('.hiring-results h2')
      : inOffice
        ? paper.current?.querySelector<HTMLElement>('.hiring-file h2')
        : null
    heading?.focus({ preventScroll: true })
    if (finished) desk.current?.scrollIntoView({ behavior: scroll })
  }, [inOffice, game.current, finished, scroll])
  const sceneStage: OfficeStage =
    phase === 'brief'
      ? 'brief'
      : finished
        ? 'closed'
        : file.decision
          ? file.decision.kind === 'hire'
            ? 'hired'
            : 'rejected'
          : stage
  return (
    <article
      ref={story}
      className="hiring-story"
      data-brief={phase === 'brief' || undefined}
    >
      <header className="hiring-intro">
        <span className="world-role">Senior full-stack engineer</span>
        <h1 id="project-heading">Yandex</h1>
        <p>
          I worked on tools for recruiters to post jobs, filter applications and
          track interviews.
        </p>
      </header>
      <div className="hiring-office">
        <figure aria-label="A clay recruitment office, with a candidate at your desk, a computer, files, and a waiting area">
          <SceneBoundary
            compact
            still="yandex"
            onRetry={() => setSceneFailed(false)}
            onFailure={() => {
              setSceneFailed(true)
              if (phase === 'arriving') setPhase('file')
              onReady()
            }}
          >
            <HiringOffice
              cat={cat}
              observatory={observatory}
              harbor={harbor}
              air={air}
              hour={hour}
              cue={file.seen.length + file.offers.length}
              lit={lit}
              toggle={() => setLit((on) => !on)}
              candidate={game.current}
              hired={hired}
              stage={sceneStage}
              paused={reduced}
              arrived={phase !== 'arriving'}
              onArrive={() => setPhase('file')}
              onReady={onReady}
            />
          </SceneBoundary>
        </figure>
        <DeskAir air={air} hour={hour} lit={lit} />
        {!sceneFailed && (
          <>
            <Passage
              pin={harbor}
              to="marketdata"
              className="hiring-harbor"
              carry="boat"
              label="Follow the delivery boat to MarketData’s lighthouse"
            />
            <Passage
              pin={observatory}
              to="quantori"
              className="hiring-observatory"
              carry="pig"
              label="Visit the pig at Quantori’s night observatory"
            />
            <button
              type="button"
              className="hiring-cat"
              aria-label="Pet the sleeping cat"
              ref={cat}
            />
          </>
        )}
        <button
          className="hiring-light"
          onClick={() => setLit((on) => !on)}
          aria-pressed={lit}
          aria-label="Desk lamp"
        >
          <LampDesk size={18} />
        </button>
        <div className="hiring-office-note">
          <i />
          <time>{String(9 + hour * 2).padStart(2, '0')}:00</time>
          <span>
            {phase === 'brief'
              ? 'VACANCY FS-03'
              : finished
                ? 'OFFICE CLOSED'
                : candidate.name}
          </span>
        </div>
        {said &&
          phase === 'file' &&
          !file.decision &&
          revealed(file).includes(said) && (
            <div key={said} className="hiring-bubble" aria-hidden="true">
              <small>
                {said === 'security' ? 'Security desk' : first} ·{' '}
                {evidenceNames[said]}
              </small>
              <p>
                {said === 'salary'
                  ? file.reply
                  : said !== 'application' && candidate.evidence[said]}
              </p>
            </div>
          )}
        {phase === 'arriving' && !file.decision && !finished && (
          <button className="hiring-skip" onClick={() => setPhase('file')}>
            Skip
            <FastForward size={14} />
          </button>
        )}
      </div>
      <div
        className="hiring-daybar"
        aria-label="Hiring day resources"
        hidden={phase === 'brief'}
      >
        <strong>
          {finished
            ? 'DAY COMPLETE'
            : `CANDIDATE ${game.order.indexOf(game.current) + 1} OF ${candidates.length}`}
        </strong>
        <span>
          <ClipboardCheck size={15} />
          {game.checks} {game.checks === 1 ? 'check' : 'checks'}
        </span>
        <span>
          <Users size={15} />
          {hires(game)}/{vacancy.seats}
          <em> seats</em>
        </span>
        <span>
          <Coins size={15} />
          {vacancy.budget - salaryUsed(game)}
          <em> credits</em>
        </span>
      </div>
      <div ref={desk} className="hiring-desk">
        {finished ? (
          <DayReview game={game} dispatch={act} />
        ) : phase === 'brief' ? (
          <VacancyBrief onStart={(order) => act({ type: 'restart', order })} />
        ) : file.decision ? (
          <div ref={feedback}>
            <Receipt game={game} dispatch={act} />
          </div>
        ) : (
          <>
            <div ref={paper} className="hiring-papers">
              <Vacancy />
              <CandidateFile
                key={`file-${candidate.id}`}
                game={game}
                dispatch={act}
              />
              <DeskTools key={candidate.id} game={game} dispatch={act} />
            </div>
            <div className="hiring-decisions">
              <p className="hiring-decision-note">
                {step && !target ? (
                  !game.checks && step.target ? (
                    'No checks left today.'
                  ) : (
                    step.message
                  )
                ) : (
                  <>
                    Evidence ·{' '}
                    <button
                      className="hiring-source"
                      onClick={() => goTo('.hiring-evidence input:checked')}
                    >
                      {evidenceNames[file.cited]}
                    </button>
                  </>
                )}
              </p>
              <button
                className="hiring-stamp is-reject"
                onClick={() => act({ type: 'decide', kind: 'pass' })}
              >
                Reject
              </button>
              {target ? (
                <button
                  className="hiring-next hiring-step"
                  aria-controls={`hiring-${target}`}
                  onClick={() =>
                    target === 'salary'
                      ? goTo('#hiring-salary')
                      : act({ type: 'check', check: target })
                  }
                >
                  {steps[target]}{' '}
                  {target === 'salary' ? (
                    <ChevronRight size={16} />
                  ) : (
                    <span className="hiring-cost">
                      <ClipboardCheck size={14} /> 1{' '}
                      <span className="sr-only">check</span>
                    </span>
                  )}
                </button>
              ) : (
                <button
                  className="hiring-stamp is-hire"
                  onClick={() => act({ type: 'decide', kind: 'hire' })}
                  disabled={Boolean(step)}
                >
                  Hire
                </button>
              )}
            </div>
          </>
        )}
      </div>
      <footer className="hiring-outro">
        <p>
          I put my own tech stack in the job ad and wrote six fictional
          applications.
        </p>
      </footer>
    </article>
  )
}
