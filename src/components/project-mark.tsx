import Image from 'next/image'
import { monogram, type Project } from '@/lib/projects'
import { COLS, ROWS, initialDesign, colorsFor } from './marketdata/design'

const rugColors = colorsFor(initialDesign)

const rugPaths = rugColors.map((fill, index) => {
  let d = ''
  for (let i = 0; i < initialDesign.pixels.length; i++) {
    if (initialDesign.pixels[i] === index && index !== 1)
      d += `M${i % COLS} ${Math.floor(i / COLS)}h1v1h-1Z`
  }
  return { fill, d }
})

function TinyRug() {
  return (
    <svg
      className="project-mark rug-mark"
      viewBox={`-1 -1 ${COLS + 2} ${ROWS + 2}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect
        x={-1}
        y={-1}
        width={COLS + 2}
        height={ROWS + 2}
        fill={rugColors[1]}
      />
      {rugPaths.map(
        ({ fill, d }) => d && <path key={fill} fill={fill} d={d} />,
      )}
    </svg>
  )
}

export function ProjectMark({ project }: { project: Project }) {
  if (project.id === 'akts') return <TinyRug />
  const src = project.mark ?? project.logo
  if (src)
    return (
      <Image
        className="project-mark"
        src={src}
        alt=""
        width={20}
        height={20}
        unoptimized
      />
    )
  return (
    <span
      className="project-mark monogram-mark"
      style={{ '--project-color': project.color } as React.CSSProperties}
      aria-hidden="true"
    >
      {monogram(project)}
    </span>
  )
}
