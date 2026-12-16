'use client'

import { Fragment, useState, type Dispatch } from 'react'
import {
  MessagesSquare,
  FileSearch,
  ShieldCheck,
  Paperclip,
  Send,
  Lock,
  DoorOpen,
} from 'lucide-react'
import {
  candidates,
  evidenceNames,
  vacancy,
  type Check,
  type Evidence,
} from './candidates'
import {
  canCheck,
  canOffer,
  interviewed,
  salaryUsed,
  type Action,
  type Game,
} from './game'

export function VacancyBrief({ onStart }: { onStart: () => void }) {
  return (
    <section
      className="hiring-paper hiring-vacancy hiring-brief"
      aria-label="Your task today"
    >
      <div>
        <small>SIX APPLICATIONS</small>
        <h3 tabIndex={-1}>{vacancy.role}</h3>
        <div className="hiring-tags">
          {vacancy.tags.map((tag) => (
            <span className="hiring-tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <p>
          Hire {vacancy.seats} engineers with{' '}
          <strong>{vacancy.years}+ years</strong> in production, from UI to
          database. Each question and offer costs one check. Reject a clear
          mismatch straight from the application.
        </p>
      </div>
      <div>
        <dl className="hiring-facts">
          <dt>Salary ceiling</dt>
          <dd>{vacancy.cap} credits each</dd>
          <dt>Shared budget</dt>
          <dd>{vacancy.budget} credits</dd>
          <dt>Checks for the day</dt>
          <dd>{vacancy.checks}</dd>
        </dl>
        <button className="hiring-next" onClick={onStart}>
          <DoorOpen size={17} />
          Call the first candidate
        </button>
      </div>
    </section>
  )
}

export function Vacancy() {
  return (
    <aside
      className="hiring-paper hiring-vacancy"
      aria-label="Vacancy requirements"
    >
      <small>VACANCY / FS-03</small>
      <h3>{vacancy.role}</h3>
      <div className="hiring-tags">
        {vacancy.tags.map((tag) => (
          <span className="hiring-tag" key={tag}>
            {tag}
          </span>
        ))}
      </div>
      <p>
        <strong>{vacancy.years}+ years</strong> of production work. Own features
        from the screen to the database.
      </p>
      <hr />
      <p>To hire, run both interviews, verify the records and agree on pay.</p>
      <p>To reject, mark the note that shows a mismatch.</p>
      <hr />
      <dl className="hiring-facts">
        <dt>Open seats</dt>
        <dd>{vacancy.seats}</dd>
        <dt>Salary ceiling</dt>
        <dd>{vacancy.cap} each</dd>
        <dt>Shared budget</dt>
        <dd>{vacancy.budget}</dd>
      </dl>
    </aside>
  )
}

function EvidenceNote({
  game,
  kind,
  dispatch,
}: {
  game: Game
  kind: Evidence
  dispatch: Dispatch<Action>
}) {
  const candidate = candidates[game.current]
  const file = game.files[game.current]
  const text =
    kind === 'application'
      ? null
      : kind === 'salary'
        ? file.reply
        : candidate.evidence[kind]
  return (
    <label className="hiring-evidence">
      <input
        type="radio"
        name={`evidence-${candidate.id}`}
        value={kind}
        checked={file.cited === kind}
        disabled={Boolean(file.decision)}
        onChange={() => dispatch({ type: 'cite', evidence: kind })}
      />
      <span>
        <strong>
          <span className="sr-only">Base rejection on </span>
          {evidenceNames[kind]}
        </strong>
        {text && <span>{text}</span>}
      </span>
    </label>
  )
}

export function CandidateFile({
  game,
  dispatch,
}: {
  game: Game
  dispatch: Dispatch<Action>
}) {
  const candidate = candidates[game.current]
  return (
    <section
      className="hiring-paper hiring-file"
      aria-label={`${candidate.name}'s application`}
    >
      <div className="hiring-file-top">
        <div>
          <small>
            APPLICATION / {String(game.current + 1).padStart(2, '0')}
          </small>
          <h3 tabIndex={-1}>{candidate.name}</h3>
        </div>
        <div className="hiring-initials" aria-hidden="true">
          {candidate.name
            .split(' ')
            .map((word) => word[0])
            .join('')}
        </div>
      </div>
      <p>
        <strong>{candidate.role}</strong>
      </p>
      <div className="hiring-tags">
        {candidate.tags.map((tag) => (
          <span className="hiring-tag" key={tag}>
            {tag}
          </span>
        ))}
      </div>
      <dl className="hiring-facts">
        <dt>Experience claimed</dt>
        <dd>{candidate.years} years</dd>
        <dt>Salary requested</dt>
        <dd>{candidate.ask} credits</dd>
      </dl>
      <p>{candidate.intro}</p>
      <p className="hiring-project">
        <small>RECENT PROJECT</small>
        <br />
        {candidate.project}
      </p>
      <EvidenceNote game={game} kind="application" dispatch={dispatch} />
    </section>
  )
}

const questions: {
  check: Check
  label: string
  ask: string
  icon: typeof MessagesSquare
}[] = [
  {
    check: 'technical',
    label: 'Round 1 · Stack',
    ask: '“How do you save a React form to PostgreSQL?”',
    icon: MessagesSquare,
  },
  {
    check: 'project',
    label: 'Round 2 · Project',
    ask: '“What did you build yourself?”',
    icon: FileSearch,
  },
  {
    check: 'security',
    label: 'Security check',
    ask: 'Verify employers and dates.',
    icon: ShieldCheck,
  },
  {
    check: 'clarify',
    label: 'Follow-up',
    ask: '“Can you explain these records?”',
    icon: Paperclip,
  },
]

export function DeskTools({
  game,
  dispatch,
}: {
  game: Game
  dispatch: Dispatch<Action>
}) {
  const candidate = candidates[game.current]
  const file = game.files[game.current]
  const [salary, setSalary] = useState(file.agreed ?? file.offers.at(-1) ?? 100)
  const remaining = vacancy.budget - salaryUsed(game)
  const limit = Math.min(vacancy.cap, remaining)
  const offerEnabled = canOffer(game, salary)
  return (
    <aside
      className="hiring-paper hiring-tools"
      aria-label="Interview and offer tools"
    >
      <small>INTERVIEW · 1 CHECK EACH</small>
      <div className="hiring-tools-list">
        {questions.map(({ check, label, ask, icon: Icon }) => {
          const seen = file.seen.includes(check)
          const prerequisite =
            check === 'project' && !file.seen.includes('technical')
              ? 'After round 1'
              : check === 'clarify' && !file.seen.includes('security')
                ? 'After the security check'
                : null
          return (
            <Fragment key={check}>
              <button
                className={`hiring-tool hiring-question${seen ? ' is-asked' : ''}`}
                id={`hiring-${check}`}
                onClick={() => dispatch({ type: 'check', check })}
                disabled={!canCheck(game, check)}
              >
                <small>
                  {prerequisite ? <Lock size={14} /> : <Icon size={14} />}
                  {label}
                </small>
                <span>{prerequisite ?? ask}</span>
              </button>
              {seen && (
                <EvidenceNote game={game} kind={check} dispatch={dispatch} />
              )}
            </Fragment>
          )
        })}
      </div>
      {interviewed(file) ? (
        <div className="hiring-offer">
          <div>
            <label htmlFor="hiring-salary">
              Monthly offer · asks {candidate.ask}
            </label>
            <output htmlFor="hiring-salary">
              {salary}
              <small> credits</small>
            </output>
            <input
              id="hiring-salary"
              type="range"
              min={80}
              max={vacancy.cap}
              step={5}
              value={salary}
              onChange={(event) => setSalary(Number(event.target.value))}
              disabled={
                Boolean(file.decision) ||
                file.agreed !== undefined ||
                file.offers.length === 2 ||
                !game.checks
              }
            />
          </div>
          <div>
            <p className="hiring-meta">
              {file.agreed !== undefined
                ? 'Offer accepted'
                : file.offers.length === 2
                  ? 'No offers left'
                  : file.offers.length
                    ? 'Last offer · 1 check'
                    : '2 offers left · 1 check each'}
            </p>
            <button
              className="hiring-tool"
              disabled={!offerEnabled}
              onClick={() => dispatch({ type: 'offer', salary })}
            >
              <Send size={16} />
              Make offer
            </button>
            {file.reply && (
              <EvidenceNote game={game} kind="salary" dispatch={dispatch} />
            )}
            {salary > limit && (
              <p className="hiring-meta">
                {remaining} credits remain for both seats.
              </p>
            )}
            {!game.checks && !file.agreed && (
              <p className="hiring-meta">
                No checks left. You can still close files.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="hiring-offer is-locked">
          <h4>
            <Lock size={15} /> Talk salary
          </h4>
          <p className="hiring-meta">After both rounds</p>
        </div>
      )}
    </aside>
  )
}
