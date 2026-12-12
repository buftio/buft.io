'use client'

import { useAnalytics } from '@/components/use-analytics'

export function ThanksAnalytics() {
  useAnalytics('thanks')
  return null
}
