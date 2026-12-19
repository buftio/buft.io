import { memo, useRef } from 'react'
import { useVisibleMotion } from '../../components/use-visible-motion'

function Car({ away = false }: { away?: boolean }) {
  return (
    <span className={away ? 'spera-car is-away' : 'spera-car'}>
      <svg width="32" height="40" viewBox="0 0 32 40" fill="#38263d">
        <path d="M10 1h13l-1 2h-4l-6 6v2h6v4h-2v-2H10V8l5-5h-4z" />
        <path d="M5 14h22l3 11-2 9-4 3H8l-4-3-2-9z" />
        <path
          d="M5 15h22l1 3H4zm-1 13 24-.5-1 5-4 2H8l-3-2z"
          fill={away ? '#c45140' : '#408097'}
        />
        <path d="M6 19h5v7H4zm7 0h6v7h-6zm8 0h5l2 7h-7z" fill="#ffe5a2" />
        <path d="M10 14h17l1 2H7zm1 16 12-1v1H11z" fill="#ffb375" />
        <path d="M10 26v-2q-2-3-4 .6V26m11 0v-2q-1-4-3-.6V26m11 0v-2q-2-3-4 .6V26" />
      </svg>
    </span>
  )
}
export const Cable = memo(function Cable() {
  const wire = useRef<HTMLDivElement>(null)
  useVisibleMotion(wire)
  return (
    <div className="spera-cable" ref={wire} aria-hidden>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 600 80"
        preserveAspectRatio="none"
      >
        <path
          d="M0 0Q300 72 600 0"
          stroke="#311b38"
          strokeWidth="1.3"
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
      </svg>
      <Car />
      <Car away />
    </div>
  )
})
