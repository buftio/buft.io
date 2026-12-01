'use client'

import dynamic from 'next/dynamic'
import { ArrowUpRight, X } from 'lucide-react'
import type { CSSProperties, Ref } from 'react'
import { projects } from '@/lib/projects'
import { ProjectMark } from './project-mark'
import { SceneBoundary } from './scene-boundary'
import { BarSteps, StoryEnd } from './story-end'

const ProjectVignette = dynamic(() => import('./three/project-vignette'), {
  ssr: false,
  loading: () => (
    <figure className="project-vignette">
      <div className="mini-world" />
    </figure>
  ),
})
const GliteStory = dynamic(() => import('./glite/story'))
const CarpetFactoryStory = dynamic(() => import('./marketdata/story'))
const YandexStory = dynamic(() => import('./yandex/story'))
const SperasoftStory = dynamic(() => import('./sperasoft/story'))
const LumiprobeStory = dynamic(() => import('./lumiprobe/story'))
const QuantoriStory = dynamic(() => import('./quantori/story'))
const KonturStory = dynamic(() => import('./kontur/story'))
const EpamStory = dynamic(() => import('./epam/story'))
const stories: Record<string, typeof GliteStory> = {
  glite: GliteStory,
  akts: CarpetFactoryStory,
  yandex: YandexStory,
  sperasoft: SperasoftStory,
  lumiprobe: LumiprobeStory,
  quantori: QuantoriStory,
  kontur: KonturStory,
  epam: EpamStory,
}
const dialogSkin: Record<string, string> = {
  glite: 'glite-dialog',
  quantori: 'quantori-dialog',
  yandex: 'yandex-dialog',
  akts: 'market-dialog',
  epam: 'epam-dialog',
  sperasoft: 'spera-dialog',
  kontur: 'kontur-dialog',
  lumiprobe: 'lumiprobe-dialog',
}
const readingWidth = new Set(['sperasoft', 'marketdata'])

export function ProjectDialog({
  ref,
  index,
  quick,
  reduced,
  onClose,
  onSwitch,
  onReady,
}: {
  ref: Ref<HTMLDialogElement>
  index: number
  quick: boolean
  reduced: boolean
  onClose: () => void
  onSwitch: (index: number) => void
  onReady: () => void
}) {
  const opened = projects[index]
  const Story = stories[opened.id]
  return (
    <dialog
      open
      className={`project-dialog ${dialogSkin[opened.id] ?? ''} ${readingWidth.has(opened.id) ? '' : 'is-wide'} ${quick ? 'is-quick' : ''}`}
      ref={ref}
      onCancel={onClose}
      aria-labelledby="project-heading"
    >
      <div className="project-window-bar">
        <span>
          {opened.name} · {opened.period}
        </span>
        <BarSteps index={index} onSwitch={onSwitch} />
        <button onClick={onClose} aria-label="Close project">
          <X size={19} />
        </button>
      </div>
      {Story ? (
        <Story reduced={reduced} onReady={onReady} />
      ) : (
        <article
          className="project-article"
          style={{ '--project-color': opened.color } as CSSProperties}
        >
          <div className="article-meta">
            <span>{opened.name}</span>
            <span>{opened.field}</span>
          </div>
          <h2 id="project-heading">{opened.title}</h2>
          <p className="article-intro">{opened.story}</p>
          <SceneBoundary compact key={opened.id}>
            <ProjectVignette
              project={opened}
              reduced={reduced}
              onReady={onReady}
            />
          </SceneBoundary>
          <div className="article-bottom">
            <div>
              <span className="eyebrow">MY PART</span>
              <h3>{opened.role}</h3>
              {opened.details.map((detail) => (
                <p key={detail}>{detail}</p>
              ))}
            </div>
            {opened.url && (
              <a
                className="visit-link"
                href={opened.url}
                target="_blank"
                rel="noreferrer"
              >
                Visit {opened.name} <ArrowUpRight size={17} />
              </a>
            )}
          </div>
        </article>
      )}
      <StoryEnd index={index} onSwitch={onSwitch} />
      <nav className="dialog-nav" aria-label="Projects">
        {projects.map((item, at) => (
          <button
            key={item.id}
            onClick={() => onSwitch(at)}
            className={index === at ? 'current' : ''}
            aria-label={item.name}
            aria-current={index === at ? 'page' : undefined}
          >
            <ProjectMark project={item} />
            <span className="dialog-nav-name">{item.name}</span>
          </button>
        ))}
      </nav>
    </dialog>
  )
}
