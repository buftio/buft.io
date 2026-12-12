import { useEffect } from 'react'
import { measurePage, track } from '../../public/visit.js'
import { projects } from '@/lib/projects'
import { shrinePath } from '@/lib/site'

export function useAnalytics(selected: number | null, cv: boolean) {
  const page = selected === null ? 'home' : projects[selected].id
  useEffect(() => measurePage(cv ? 'cv' : page), [page, cv])
  useEffect(() => {
    track('view', page)
    const click = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest('a')
      if (!link) return
      if (link.protocol === 'mailto:') track('contact', page, 'email')
      else if (link.hostname === 'www.linkedin.com')
        track('contact', page, 'linkedin')
      else if (link.hostname === 'github.com' && link.pathname === '/buftio')
        track('contact', page, 'github')
      else if (link.pathname === shrinePath)
        track(
          'shrine',
          page,
          link.classList.contains('stone-door') ? 'stone' : 'cv',
        )
    }
    document.addEventListener('click', click, true)
    return () => document.removeEventListener('click', click, true)
  }, [page])

  useEffect(() => {
    if (cv) track('cv', 'home')
  }, [cv])
}
