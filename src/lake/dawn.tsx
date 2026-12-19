import { assembledKey } from './assembly'
import './dawn.css'

// Check before first paint, even when the application bundle is late.
const resume =
  "try{if(sessionStorage.getItem('" +
  assembledKey +
  "'))document.currentScript.dataset.seen=''}catch{}"

// Long, broken reflections nearer the eye. Two alternating sets of crests.
function glints(seed: number) {
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let path = ''
  for (let i = 0; i < 62; i++) {
    const depth = (i / 62) ** 2
    const x = Math.round((random() + random() - 1) * (20 + depth * 138))
    const y = Math.round(depth * 330)
    const w = Math.round((1 + random() * 10) * (1 + depth))
    const h = depth < 0.3 ? 0.6 : 1
    path += `M${x - w} ${y}l${w} -${h} ${w} ${h} -${w} ${h}Z`
  }
  return path
}

const crests = [glints(11), glints(59)]

export function Dawn({ night }: { night: boolean }) {
  return (
    <div
      className="lake-dawn"
      aria-hidden="true"
      data-night={night || undefined}
      ref={(element) => {
        element?.setAttribute('data-kindled', '')
      }}
    >
      <script
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: resume }}
      />
      <div className="dawn-sky">
        <div className="dawn-sun" />
        <div className="dawn-motes" />
        <div className="dawn-water">
          <svg viewBox="-130 0 260 340" preserveAspectRatio="none">
            {crests.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  )
}
