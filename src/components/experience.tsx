import Link from 'next/link'
import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { role } from '@/lib/site'
import { WorkHistory } from './work-history'
import { ContactLinks } from './story-end'

export function Experience({
  onOpen,
  onClose,
}: {
  onOpen: (index: number) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      className="experience"
      ref={ref}
      onClose={onClose}
      closedby="any"
      aria-labelledby="experience-title"
    >
      <div>
        <header>
          <div>
            <h2 id="experience-title">Igor Ostanin</h2>
            <p>
              {role} ·{' '}
              <Link prefetch={false} className="full-cv" href="/cv">
                Full CV
              </Link>
            </p>
          </div>
          <button aria-label="Close CV" onClick={onClose}>
            <X size={20} />
          </button>
        </header>
        <WorkHistory
          onOpen={(index) => {
            onClose()
            onOpen(index)
          }}
        />
        <footer>
          <ContactLinks />
          <Link prefetch={false} href="/thanks">
            Thanks
          </Link>
        </footer>
      </div>
    </dialog>
  )
}
