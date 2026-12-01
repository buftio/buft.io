import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { projects } from '@/lib/projects'
import { contactEmail } from '@/lib/site'
import { enhance, projectPath } from './project-link'
import { ProjectMark } from './project-mark'

const profiles = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/buftio' },
  { label: 'GitHub', href: 'https://github.com/buftio' },
]

export function ContactLinks() {
  return (
    <>
      {contactEmail && <a href={`mailto:${contactEmail}`}>{contactEmail}</a>}
      {profiles.map(({ label, href }) => (
        <a key={label} href={href} target="_blank" rel="noreferrer">
          {label} <ArrowUpRight size={13} />
        </a>
      ))}
    </>
  )
}

type Steps = { index: number; onSwitch: (index: number) => void }

export function BarSteps({ index, onSwitch }: Steps) {
  return (
    <div className="bar-steps">
      <button
        aria-label="Previous project"
        onClick={() => onSwitch(index - 1)}
        disabled={index === 0}
      >
        <ChevronLeft size={20} />
      </button>
      <button
        aria-label="Next project"
        onClick={() => onSwitch(index + 1)}
        disabled={index === projects.length - 1}
      >
        <ChevronRight size={20} />
      </button>
    </div>
  )
}

export function StoryEnd({ index, onSwitch }: Steps) {
  const last = index === projects.length - 1
  const step = last ? 0 : index + 1
  const next = projects[step]
  return (
    <footer className="story-end">
      <div className="story-end-talk">
        <span>Talk to Igor</span>
        <ContactLinks />
      </div>
      <a
        className="story-end-next"
        href={projectPath(step)}
        onClick={enhance(() => onSwitch(step))}
      >
        <span>{last ? 'Start over' : 'Next'}</span>
        <ProjectMark project={next} />
        <strong>{next.name}</strong>
        <ArrowRight size={18} />
      </a>
    </footer>
  )
}
