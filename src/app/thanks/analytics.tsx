'use client'

import { useReaderPosition } from '@/kit/use-reader-return'
import { useAnalytics } from '@/shell/use-analytics'

export function ThanksAnalytics() {
  useAnalytics('thanks')
  useReaderPosition()
  return null
}
