import { projects } from '@/lib/projects'

export function ProjectToken({ index }: { index: number }) {
  return (
    <span
      className="project-mark project-token"
      aria-hidden="true"
      style={{
        backgroundPosition: (index / (projects.length - 1)) * 100 + '% center',
        backgroundSize: 100 * projects.length + '% auto',
      }}
    />
  )
}
