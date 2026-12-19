'use client'

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { projects } from '@/lib/projects'
import { projectPath } from '../kit/project-link'
import { useVisibleMotion } from '../kit/use-visible-motion'
import { registerFlight, type Prop } from './flight/director'
import type { PathPin } from '../kit/pin'

export type PlaceId =
  | 'glite'
  | 'akts'
  | 'sperasoft'
  | 'kontur'
  | 'marketdata'
  | 'yandex'
  | 'quantori'
  | 'lumiprobe'
  | 'epam'
export type OpenProject = (
  index: number,
  anchor?: `#${string}`,
  through?: HTMLAnchorElement,
) => void
export const PassageContext = createContext<OpenProject | undefined>(undefined)

type Props = {
  carry?: Prop
  to: PlaceId
  label: string
  pin?: PathPin
  anchor?: `#${string}`
  className?: string
  children?: ReactNode
  style?: CSSProperties
  glint?: boolean
}

export function Passage({
  to,
  carry,
  label,
  anchor,
  className = '',
  children,
  style,
  pin,
  glint = true,
}: Props) {
  const open = useContext(PassageContext)
  const local = useRef<HTMLAnchorElement>(null)
  const link = pin ?? local
  const index = projects.findIndex((project) => project.id === to)
  useVisibleMotion(link)
  useEffect(() => {
    if (carry && link.current) return registerFlight(link.current)
  }, [carry, link])
  return (
    <a
      ref={link}
      href={projectPath(index) + (anchor ?? '')}
      data-path={to}
      data-carry={carry}
      data-projecting={pin ? '' : undefined}
      className={`passage ${className}`}
      style={style}
      aria-label={label}
      onClick={(event) => {
        if (
          !open ||
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return
        event.preventDefault()
        open(index, anchor, event.currentTarget)
      }}
    >
      {children}
      {glint && (
        <span className="path-glint" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
    </a>
  )
}
