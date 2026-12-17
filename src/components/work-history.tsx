import Image from 'next/image'
import { ArrowRight, ArrowUpRight, MessageCircle, Mountain } from 'lucide-react'
import { projects } from '@/lib/projects'
import { role, shrinePath, wabi } from '@/lib/site'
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

function World({ index }: { index: number }) {
  const project = projects[index]
  const personal = project.id === 'lumiprobe'
  return (
    <a href={projectPath(index)}>
      <Still name={project.id} />
      <ProjectMark project={project} />
      <span>
        <strong>{project.name}</strong>
        <span>{project.role}</span>
      </span>
      <span>{personal ? 'Open source' : project.period}</span>
      <ArrowRight size={16} aria-hidden="true" />
      <p>{personal ? project.summary : project.details.join(' ')}</p>
    </a>
  )
}

export function WorkHistory() {
  return (
    <>
      <h2 id="experience">Experience</h2>
      <nav aria-labelledby="experience">
        <a href={wabi.url} target="_blank" rel="noreferrer">
          <Still name="wabi" />
          <MessageCircle size={19} aria-hidden="true" />
          <span>
            <strong>Wabi</strong>
            {role}
          </span>
          <span className="current-work">Now</span>
          <ArrowUpRight size={16} aria-hidden="true" />
          <p>{wabi.summary}</p>
        </a>
        {projects.map(
          (p, i) => p.id !== 'lumiprobe' && <World key={p.id} index={i} />,
        )}
      </nav>
      <h2 id="personal">Personal projects</h2>
      <nav aria-labelledby="personal">
        <a href={shrinePath}>
          <Still name="carving" />
          <Mountain size={19} aria-hidden="true" />
          <span>
            <strong>Stone Shrine</strong>
            <span>Interactive sculpture</span>
          </span>
          <span>WebGL</span>
          <ArrowRight size={16} aria-hidden="true" />
          <p>
            Carve a spring into the stone. The water follows your cuts, and the
            lake keeps the pattern you made.
          </p>
        </a>
        <World index={projects.findIndex((p) => p.id === 'lumiprobe')} />
      </nav>
    </>
  )
}
