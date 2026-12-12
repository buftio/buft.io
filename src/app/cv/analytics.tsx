'use client'

import { useAnalytics } from '@/components/use-analytics'

export function CVAnalytics() {
  useAnalytics('cv', true)
  return null
}
