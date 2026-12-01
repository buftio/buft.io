import type { MouseEvent } from 'react'
import { projects } from '@/lib/projects'

export const projectPath = (index: number) => `/p/${projects[index].slug}`

export const enhance =
  (action?: () => void) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      !action ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    event.preventDefault()
    action()
  }
