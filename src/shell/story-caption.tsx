import Link from 'next/link'
import { ArrowRight, ArrowUpRight, List } from 'lucide-react'
import { projects, type ProjectId } from '@/lib/projects'
import { role, wabi } from '@/lib/site'
import { enhance, projectPath } from '../kit/project-link'

export function StoryCaption({
  index,
  onEnter,
  flat,
}: {
  flat: boolean
  index: number
  onEnter: (choice: number) => void
}) {
  const shortcut = (id: ProjectId, title: string) => {
    const choice = projects.findIndex((p) => p.id === id)
    return (
      <a
        className="work-link"
        data-trip={id}
        href={projectPath(choice)}
        onClick={enhance(() => onEnter(choice))}
      >
        {title}
      </a>
    )
  }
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
            data-trip={project.id}
            href={projectPath(index)}
            onClick={enhance(() => onEnter(index))}
          >
            {project.action} <ArrowUpRight size={19} />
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
            I build chat at{' '}
            <a className="wabi-link" href={wabi.url}>
              Wabi
            </a>
            . {flat ? 'Browse' : 'Play through'} my work on{' '}
            {shortcut('glite', 'voice AI')}, {shortcut('quantori', 'lab tools')}
            , {shortcut('sperasoft', 'Halo and FIFA')}.
          </p>
          <div className="hero-actions">
            <a
              className="enter-button"
              data-trip={projects[0].id}
              href={projectPath(0)}
              onClick={enhance(() => onEnter(0))}
            >
              {flat ? 'Explore my work' : 'Play the first story'}{' '}
              <ArrowRight size={18} />
            </a>
            <Link prefetch={false} className="view-cv" href="/cv">
              <List size={17} />
              View CV
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
