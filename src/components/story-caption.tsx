import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { projects } from '@/lib/projects'
import { role } from '@/lib/site'
import { enhance, projectPath } from './project-link'

export function StoryCaption({
  index,
  leaving = false,
  onEnter,
  onLeft,
}: {
  index: number
  leaving?: boolean
  onEnter?: () => void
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
            <span className="ember-dot" />
            {project.field}
          </div>
          <span className="project-company">
            {project.name}{' '}
            <span>
              {project.role} · {project.period}
            </span>
          </span>
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
          <a
            className="enter-button"
            href={projectPath(index)}
            onClick={enhance(onEnter)}
          >
            Step inside <ArrowUpRight size={19} />
          </a>
        </>
      ) : (
        <>
          <h1>
            Igor
            <br /> Ostanin<span className="hot-dot">.</span>
          </h1>
          <p className="hero-role">{role} · AI, science, games</p>
          <p>
            I make things people use.
            <br /> Sometimes to learn. Sometimes to discover.
            <br /> Sometimes just to play.
          </p>
          <a
            className="enter-button"
            href={projectPath(0)}
            onClick={enhance(onEnter)}
          >
            Explore my work <ArrowDown size={18} />
          </a>
        </>
      )}
    </div>
  )
}
