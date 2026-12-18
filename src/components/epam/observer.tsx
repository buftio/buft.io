import { Miniature } from '../paths/miniature'

export function Visitor({ blink }: { blink: string }) {
  return (
    <>
      <Miniature name="visitor" x={-30} y={-32} size={60} />
      <g className={blink} opacity="0">
        <Miniature name="blink" x={-30} y={-32} size={60} />
      </g>
    </>
  )
}

export function Observer({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-55 -55 110 110" aria-hidden="true">
      <g className="e-sight" stroke="#ffdf94" fill="none" strokeLinecap="round">
        <circle
          r="42"
          strokeWidth="1.4"
          strokeDasharray="54 12"
          transform="rotate(8)"
        />
        <path d="M-51 0h17m68 0h17M0 -51v17m0 68v-17" strokeWidth="2.5" />
      </g>
      <ellipse cx="0" cy="24" rx="22" ry="5" fill="#271332" opacity=".54" />
      <g className="e-peeper">
        <Visitor blink="e-peek" />
      </g>
    </svg>
  )
}
