'use client'

import { useState } from 'react'
import { DoorOpen, ListFilter } from 'lucide-react'
import { candidates, vacancy } from '@/lib/hiring/candidates'
import { rankApplications } from '@/lib/hiring/game'

export function Portrait({ index }: { index: number }) {
  return (
    <span
      className="hiring-photo"
      aria-hidden="true"
      style={{
        backgroundPositionX: (100 * index) / (candidates.length - 1) + '%',
      }}
    />
  )
}

export function VacancyBrief({
  onStart,
}: {
  onStart: (order: number[]) => void
}) {
  const [skills, setSkills] = useState<string[]>([])
  const { order, matches } = rankApplications(skills)
  const sort = (tag: string) =>
    setSkills((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    )
  return (
    <section
      className="hiring-paper hiring-vacancy hiring-brief"
      aria-label="Your task today"
    >
      <div>
        <small>
          {vacancy.checks} CHECKS · {vacancy.budget} CREDITS · {vacancy.cap} MAX
        </small>
        <h2 tabIndex={-1}>{vacancy.role}</h2>
        <p>
          Hire <b>{vacancy.seats} people</b> with <b>{vacancy.years}+ years</b>{' '}
          in production.
        </p>
        <div className="hiring-filter">
          <ListFilter size={15} /> Sort by required skills
        </div>
        <div className="hiring-tags">
          {vacancy.tags.map((tag) => (
            <button
              className="hiring-tag hiring-sort"
              key={tag}
              aria-pressed={skills.includes(tag)}
              onClick={() => sort(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
      <div>
        <output className="hiring-count">
          {skills.length
            ? `${matches} of ${order.length} list ${skills.length === 1 ? skills[0] : 'all selected skills'}`
            : `${order.length} applications`}
        </output>
        <div className="hiring-inbox">
          {order.map((index, i) => {
            const name = candidates[index].name
            return (
              <button
                key={name}
                className="hiring-id"
                aria-label={`Call ${name} first`}
                data-behind={i >= matches || undefined}
                style={{ transform: `translateX(${i * 100}%)` }}
                onClick={() =>
                  onStart([index, ...order.filter((other) => other !== index)])
                }
              >
                <span>
                  <Portrait index={index} />
                  {name.split(' ')[0]}
                </span>
              </button>
            )
          })}
        </div>
        <button className="hiring-next" onClick={() => onStart(order)}>
          <DoorOpen size={17} /> Call {candidates[order[0]].name.split(' ')[0]}{' '}
          first
        </button>
      </div>
    </section>
  )
}
