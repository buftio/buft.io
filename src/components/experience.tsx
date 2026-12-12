import { ArrowUpRight, Mountain, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { projects } from '@/lib/projects'
import { role, shrinePath } from '@/lib/site'
import { ProjectMark } from './project-mark'
import { enhance, projectPath } from './project-link'
import { ContactLinks } from './story-end'

export function Experience({
  onOpen,
  onClose,
}: {
  onOpen: (index: number) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      className="experience"
      ref={ref}
      onClose={onClose}
      closedby="any"
      aria-labelledby="experience-title"
    >
      <div>
        <header>
          <div>
            <h2 id="experience-title">Igor Ostanin</h2>
            <p>{role}</p>
          </div>
          <button aria-label="Close CV" onClick={onClose}>
            <X size={20} />
          </button>
        </header>
        <nav aria-label="Experience">
          {projects.map((p, i) => (
            <a
              key={p.id}
              href={projectPath(i)}
              onClick={enhance(() => {
                onClose()
                onOpen(i)
              })}
            >
              <ProjectMark project={p} />
              <span>
                <strong>{p.name}</strong>
                <span>{p.role}</span>
              </span>
              <span>{p.period}</span>
              <ArrowUpRight size={16} />
              <p>{p.summary}</p>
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
        <footer>
          <ContactLinks />
        </footer>
      </div>
    </dialog>
  )
}
