import { useEffect, useRef, useState, type RefObject } from 'react'
import { projects } from '@/lib/projects'
import { projectPath, enhance } from '../components/project-link'
import { ProjectMark } from '../components/project-mark'
import '@/lake/lotus-credits.css'

const key = 'buft.lake.visited.v1'

export function useVisited(selected: number | null) {
  const [visited, setVisited] = useState<string[]>([])
  const remembered = useRef(new Set<string>())
  useEffect(() => {
    const names = remembered.current
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
      if (Array.isArray(saved))
        for (const { id } of projects) if (saved.includes(id)) names.add(id)
    } catch {}
    if (selected !== null && !names.has(projects[selected].id)) {
      names.add(projects[selected].id)
      try {
        localStorage.setItem(key, JSON.stringify([...names]))
      } catch {}
    }
    setVisited((current) =>
      current.length === names.size ? current : [...names],
    )
  }, [selected])
  return visited
}

export type Credits = RefObject<HTMLDivElement | null>

export function LotusCredits({
  credits,
  onOpen,
  onPreview,
}: {
  credits: Credits
  onOpen: (index: number) => void
  onPreview: (index: number | null) => void
}) {
  return (
    <div className="lotus-credits" ref={credits}>
      {projects.map((project, i) => (
        <a
          key={project.id}
          hidden
          tabIndex={-1}
          className="lotus-credit"
          href={projectPath(i)}
          onClick={enhance(() => onOpen(i))}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') onPreview(i)
          }}
          onPointerLeave={() => onPreview(null)}
        >
          <ProjectMark project={project} />
          {project.name}
        </a>
      ))}
    </div>
  )
}
