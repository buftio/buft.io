import { useEffect, useRef, useState } from 'react'
import type { SceneState } from './types'
import { TROOPER } from './course'
import './dream.css'

export function JumpDream({ scene }: { scene: SceneState }) {
  const anchor = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const moved =
    scene.trooper.x !== TROOPER.x ||
    scene.trooper.y !== TROOPER.y ||
    !scene.trooper.grounded
  useEffect(() => {
    const node = anchor.current
    if (!node || ready || moved) return
    let visible = false,
      started = 0,
      remaining = 30000
    let timer: ReturnType<typeof setTimeout> | undefined
    const update = () => {
      if (timer !== undefined) {
        clearTimeout(timer)
        remaining -= performance.now() - started
        timer = undefined
      }
      if (visible && !document.hidden) {
        started = performance.now()
        timer = setTimeout(() => setReady(true), remaining)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(node)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [ready, moved])
  if (moved) return null
  return (
    <div className="jump-thought" ref={anchor}>
      {ready &&
        !scene.throwCharging &&
        !scene.grenade &&
        !scene.throwProgress && (
          <svg
            viewBox="0 0 234 134"
            aria-label="The little trooper imagines bouncing over the crates."
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <defs>
              <filter id="wax-pencil" colorInterpolationFilters="sRGB">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency=".52"
                  numOctaves="2"
                  result="paper"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="paper"
                  scale="2.1"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            </defs>
            <g fill="#fff7db" stroke="#6c4141" strokeWidth="2.6">
              <path d="M28 94C9 92 3 62 24 53Q16 28 49 24Q58 4 91 16C107 1 147 1 158 17Q197 6 204 37C238 44 236 80 215 87Q211 112 178 108Q159 126 134 112Q108 128 88 113C76 125 38 121 28 94Z" />
              <path d="M19 106q3-9 12-5t1 14q-15 5-13-9ZM5 124q3-7 9-2t-3 8q-8 0-6-6Z" />
            </g>
            <g filter="url(#wax-pencil)" strokeWidth="2.7" fill="none">
              <path
                stroke="#b67b44"
                fill="#ebbc72"
                d="m106 98-1-22 24-1 1 24zm5-22-1-20 20 1-2 18zm-1 2 16 18m-18-1 17-16m-11-19 13 12m-13 0 12-12"
              />
              <path stroke="#8d7148" d="m36 99 83 1 77-2m-139 6 114-1" />
              <path
                className="jump-arc"
                stroke="#ae5437"
                strokeDasharray="5 7"
                d="M56 83Q106 -20 185 84m-2-11 3 13-14-5"
              />
              <path
                className="jump-burst"
                stroke="#e67436"
                fill="#ffc650"
                d="m35 94 13-3-6-11 12 7 5-15 3 15 13-6-8 11 13 3z"
              />
              <path
                stroke="#ec9e31"
                d="m41 59 3 7m-12 6 6 2m27-14-1 5m96-34 2 6 7 2-7 1-2 7-2-7-6-1 6-2z"
              />
              <g className="jump-sketch" stroke="#374842" strokeWidth="3">
                <path
                  d="m-6 3-3 9-8-1m21-9 8 5-2 8M-9-4l-8-7m24 5 10-8"
                  strokeWidth="5"
                />
                <path
                  fill="#849755"
                  d="m-9-10 15-2 4 16-18 1zM-8-15q-3-13 10-14 11 1 9 14l-8 4-10-1z"
                />
                <path stroke="#566337" d="m-5-3 7-4-7 8 10-5" />
                <path fill="#ffd058" strokeWidth="2" d="m2-24 12 1-1 7-12-1z" />
              </g>
            </g>
          </svg>
        )}
    </div>
  )
}
