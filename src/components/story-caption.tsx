import { ArrowRight, ArrowUpRight, List } from 'lucide-react'
import { projects } from '@/lib/projects'
import { role } from '@/lib/site'
import { enhance, projectPath } from './project-link'

export function StoryCaption({
  index,
  leaving = false,
  onEnter,
  onLeft,
  onCV,
}: {
  index: number
  leaving?: boolean
  onEnter?: () => void
  onCV?: () => void
  onLeft?: () => void
}) {
  const project = index >= 0 ? projects[index] : null
  return (
    <div
      className={`story-caption ${leaving ? 'is-leaving' : ''}`}
      aria-hidden={leaving || undefined}
      inert={leaving || undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onLeft?.()
      }}
    >
      {project ? (
        <>
          <div className="eyebrow">
            {project.name} &nbsp; / &nbsp; {project.period}
          </div>
          <span className="project-company">{project.role}</span>
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
          <a
            className="enter-button"
            href={projectPath(index)}
            onClick={enhance(onEnter)}
          >
            Explore {project.name} <ArrowUpRight size={19} />
          </a>
        </>
      ) : (
        <>
          <div className="eyebrow hero-role">{role}</div>
          <h1>
            Igor <br />
            Ostanin<span className="hot-dot">.</span>
          </h1>
          <p>I build voice AI, tools for scientists, and games.</p>
          <div className="hero-actions">
            <a
              className="enter-button"
              href={projectPath(0)}
              onClick={enhance(onEnter)}
            >
              Explore work <ArrowRight size={18} />
            </a>
            <button className="view-cv" onClick={onCV}>
              <List size={17} />
              View CV
            </button>
          </div>
        </>
      )}
    </div>
  )
}
