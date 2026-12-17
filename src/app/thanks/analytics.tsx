'use client'

import { useReaderPosition } from '@/components/use-reader-return'
import { useAnalytics } from '@/components/use-analytics'

export function ThanksAnalytics() {
  useAnalytics('thanks')
  useReaderPosition()
  return null
}
