import Image from 'next/image'
import { type CSSProperties } from 'react'
import { projects } from '@/lib/projects'
import { RotateCcw } from 'lucide-react'

export function StoryPrint({
  index,
  retry,
}: {
  index: number
  retry: () => void
}) {
  const project = projects[index]
  return (
    <article
      className="story-print"
      style={{ '--accent': project.color } as CSSProperties}
    >
      <figure>
        <Image
          unoptimized
          alt=""
          width="432"
          height="288"
          src={'/stills/' + project.id + '.jpg'}
        />
        {project.id === 'epam' && (
          <figcaption>CAMELYON16 · Radboud UMC and UMC Utrecht</figcaption>
        )}
      </figure>
      <section>
        <span className="world-role">
          {project.role} · {project.period}
        </span>
        <h1 id="project-heading">{project.name}</h1>
        {project.details.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <button type="button" onClick={retry}>
          <RotateCcw size={15} aria-hidden="true" /> Retry 3D scene
        </button>
      </section>
    </article>
  )
}
