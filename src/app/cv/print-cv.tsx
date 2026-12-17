'use client'

import { Printer } from 'lucide-react'
import { useReaderPosition } from '@/components/use-reader-return'
import { useAnalytics } from '@/components/use-analytics'

export function PrintCV() {
  useAnalytics('cv')
  useReaderPosition()
  return (
    <button type="button" className="cv-save" onClick={() => window.print()}>
      <Printer size={16} aria-hidden="true" />
      Print / PDF
    </button>
  )
}
