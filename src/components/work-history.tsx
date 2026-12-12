import { ArrowUpRight, MessageCircle, Mountain } from 'lucide-react'
import { projects } from '@/lib/projects'
import { shrinePath, wabi } from '@/lib/site'
import { ProjectMark } from './project-mark'
import { enhance, projectPath } from './project-link'

export function WorkHistory({ onOpen }: { onOpen?: (index: number) => void }) {
  return (
    <nav aria-label="Experience">
      <a href={wabi.url} target="_blank" rel="noreferrer">
        <MessageCircle size={19} aria-hidden="true" />
        <span>
          <strong>Wabi</strong>Personal AI
        </span>
        <span className="current-work">Now</span>
        <ArrowUpRight size={16} />
        <p>{wabi.summary}</p>
      </a>
      {projects.map((p, i) => (
        <a
          key={p.id}
          href={projectPath(i)}
          onClick={onOpen ? enhance(() => onOpen(i)) : undefined}
        >
          <ProjectMark project={p} />
          <span>
            <strong>{p.name}</strong>
            <span>{p.role}</span>
          </span>
          <span>{p.period}</span>
          <ArrowUpRight size={16} />
          <p>
            {onOpen || p.id === 'lumiprobe' ? p.summary : p.details.join(' ')}
          </p>
        </a>
      ))}
      <a href={shrinePath}>
        <Mountain size={19} aria-hidden="true" />
        <span>
          <strong>Stone Shrine</strong>
          <span>Carving toy</span>
        </span>
        <span>Personal</span>
        <ArrowUpRight size={16} />
      </a>
    </nav>
  )
}
