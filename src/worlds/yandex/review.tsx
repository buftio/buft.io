'use client'

import { ArrowRight, RotateCcw } from 'lucide-react'
import { candidates, evidenceNames, vacancy } from '@/lib/hiring/candidates'
import { results, type Action, type Game } from '@/lib/hiring/game'
import type { Dispatch } from 'react'
import { Portrait } from './inbox'

export function Receipt({
  game,
  dispatch,
}: {
  game: Game
  dispatch: Dispatch<Action>
}) {
  const file = game.files[game.current]
  const candidate = candidates[game.current]
  const decision = file.decision
  if (!decision) return null
  return (
    <section
      className="hiring-receipt"
      aria-label="Decision review"
      aria-live="polite"
    >
      <strong className="hiring-points" data-perfect={decision.score === 3}>
        {decision.score}/3
      </strong>
      <div className="hiring-mark">
        <Portrait index={game.current} />
        <div>
          <h2 tabIndex={-1}>{candidate.name}</h2>
          <strong className="hiring-ink" data-hired={decision.kind === 'hire'}>
            {decision.kind === 'hire' ? 'HIRED' : 'REJECTED'}
          </strong>
        </div>
      </div>
      <p>{candidate.review}</p>
      {decision.score === 1 && (
        <p>Select the note that proves the mismatch to get full credit.</p>
      )}
      <details>
        <summary>
          {decision.kind === 'hire'
            ? `Hired for ${decision.salary} credits`
            : `Rejected on ${evidenceNames[file.cited]}`}
        </summary>
        <p>
          {file.cited === 'application'
            ? candidate.intro
            : file.cited === 'salary'
              ? file.reply
              : candidate.evidence[file.cited]}
        </p>
        <p>{decision.message}</p>
      </details>
      <button
        className="hiring-next"
        onClick={() => dispatch({ type: 'next' })}
      >
        {game.files.every((item) => item.decision)
          ? 'Finish the day'
          : 'Call the next candidate'}
        <ArrowRight size={17} />
      </button>
    </section>
  )
}

export function DayReview({
  game,
  dispatch,
}: {
  game: Game
  dispatch: Dispatch<Action>
}) {
  const score = results(game)
  const names = game.order
    .filter((i) => game.files[i].decision?.kind === 'hire')
    .map((i) => candidates[i].name.split(' ')[0])
  const replay = () => {
    const order = candidates.map((_, i) => i)
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    dispatch({ type: 'restart', order })
  }
  return (
    <section
      className="hiring-paper hiring-results"
      aria-label="End of day review"
    >
      <small>END OF DAY / RECRUITMENT</small>
      <h2 tabIndex={-1}>
        {names.length
          ? `Hired ${names.join(' and ')} for ${score.total} credits`
          : 'No hires today'}
      </h2>
      <button className="hiring-next" onClick={replay}>
        <RotateCcw size={17} />
        Another day
      </button>
      <div className="hiring-result-numbers">
        <div>
          <strong>{score.percent}%</strong>
          <span>decision score</span>
        </div>
        <div>
          <strong>
            {score.goodHires}/{vacancy.seats}
          </strong>
          <span>suitable hires</span>
        </div>
        <div>
          <strong>
            {score.total}/{vacancy.budget}
          </strong>
          <span>salary credits</span>
        </div>
      </div>
      <ol className="hiring-ledger">
        {game.order.map((index) => {
          const candidate = candidates[index]
          const file = game.files[index]
          return (
            <li key={candidate.id}>
              <strong>{candidate.name}</strong>
              <small>
                {file.decision?.kind === 'hire' ? 'Hired' : 'Rejected'} ·{' '}
                {file.decision?.score ?? 0}/3
              </small>
              <p>{candidate.review}</p>
              <small>Evidence · {evidenceNames[file.cited]}</small>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
