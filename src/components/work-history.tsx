import Image from 'next/image'
import { ArrowUpRight, MessageCircle, Mountain } from 'lucide-react'
import { projects } from '@/lib/projects'
import { shrinePath, wabi } from '@/lib/site'
import { ProjectMark } from './project-mark'
import { projectPath } from './project-link'

function Still({ name }: { name: string }) {
  return (
    <span className="cv-still">
      <Image
        src={'/stills/' + name + (name === 'wabi' ? '.svg' : '.jpg')}
        alt=""
        width={144}
        height={96}
        unoptimized
      />
    </span>
  )
}

export function WorkHistory() {
  return (
    <nav aria-label="Experience">
      <a href={wabi.url} target="_blank" rel="noreferrer">
        <Still name="wabi" />
        <MessageCircle size={19} aria-hidden="true" />
        <span>
          <strong>Wabi</strong>Personal AI
        </span>
        <span className="current-work">Now</span>
        <ArrowUpRight size={16} />
        <p>{wabi.summary}</p>
      </a>
      {projects.map((p, i) => (
        <a key={p.id} href={projectPath(i)}>
          <Still name={p.id} />
          <ProjectMark project={p} />
          <span>
            <strong>{p.name}</strong>
            <span>{p.role}</span>
          </span>
          <span>{p.period}</span>
          <ArrowUpRight size={16} />
          <p>{p.id === 'lumiprobe' ? p.summary : p.details.join(' ')}</p>
        </a>
      ))}
      <a href={shrinePath}>
        <Still name="carving" />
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
