import Link from 'next/link'
import { ArrowRight, ArrowUpRight, List } from 'lucide-react'
import { projects } from '@/lib/projects'
import { role, wabi } from '@/lib/site'
import { enhance, projectPath } from './project-link'

export function StoryCaption({
  index,
  onEnter,
  onCV,
}: {
  index: number
  onEnter: () => void
  onCV: () => void
}) {
  const project = index >= 0 ? projects[index] : null
  return (
    <div className="story-caption">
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
          <p>
            I’m building personal AI at{' '}
            <a className="wabi-link" href={wabi.url}>
              Wabi
            </a>
            . I’ve also worked on voice AI, lab tools, Halo and FIFA.
          </p>
          <div className="hero-actions">
            <a
              className="enter-button"
              href={projectPath(0)}
              onClick={enhance(onEnter)}
            >
              Explore work <ArrowRight size={18} />
            </a>
            <Link
              prefetch={false}
              className="view-cv"
              href="/cv"
              aria-haspopup="dialog"
              onClick={enhance(onCV)}
            >
              <List size={17} />
              View CV
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
