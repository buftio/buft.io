import Link from 'next/link'
import { ArrowUpRight, Mail } from 'lucide-react'
import { contactEmail, profiles } from '@/lib/site'

export function ContactLinks() {
  return (
    <>
      {contactEmail && (
        <a href={`mailto:${contactEmail}`} aria-label={contactEmail}>
          <Mail className="contact-icon" size={18} aria-hidden="true" />
          <span>{contactEmail}</span>
        </a>
      )}
      {profiles.map(({ label, href }) => (
        <a key={label} href={href} target="_blank" rel="me noreferrer">
          {label} <ArrowUpRight size={13} />
        </a>
      ))}
    </>
  )
}

export function StoryEnd() {
  return (
    <footer className="story-end">
      <div className="story-end-talk">
        <span>Talk to Igor</span>
        <ContactLinks />
        <Link prefetch={false} href="/thanks">
          Thanks
        </Link>
      </div>
    </footer>
  )
}
