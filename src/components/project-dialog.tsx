'use client'

import { preload } from 'react-dom'
import dynamic from 'next/dynamic'
import {
  AudioLines,
  Orbit,
  BriefcaseBusiness,
  SwatchBook,
  Ship,
  Microscope,
  Gamepad2,
  Factory,
  FlaskConical,
  X,
} from 'lucide-react'
import { useState, useCallback, type CSSProperties, type Ref } from 'react'
import { projects } from '@/lib/projects'
import { ProjectMark } from './project-mark'
import { BarSteps, StoryEnd } from './story-end'

const icons = {
  conversation: AudioLines,
  research: Orbit,
  search: BriefcaseBusiness,
  textile: SwatchBook,
  metrics: Ship,
  microscope: Microscope,
  game: Gamepad2,
  bank: Factory,
  molecule: FlaskConical,
}

const HarborStory = dynamic(() => import('./harbor/story'))
const GliteStory = dynamic(() => import('./glite/story'))
const CarpetFactoryStory = dynamic(() => import('./marketdata/story'))
const YandexStory = dynamic(() => import('./yandex/story'))
const SperasoftStory = dynamic(() => import('./sperasoft/story'))
const LumiprobeStory = dynamic(() => import('./lumiprobe/story'))
const QuantoriStory = dynamic(() => import('./quantori/story'))
const KonturStory = dynamic(() => import('./kontur/story'))
const EpamStory = dynamic(() => import('./epam/story'))
const stories: Record<string, typeof GliteStory> = {
  marketdata: HarborStory,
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
  marketdata: 'harbor-dialog',
  glite: 'glite-dialog',
  quantori: 'quantori-dialog',
  yandex: 'yandex-dialog',
  akts: 'market-dialog',
  epam: 'epam-dialog',
  sperasoft: 'spera-dialog',
  kontur: 'kontur-dialog',
  lumiprobe: 'lumiprobe-dialog',
}

export function ProjectDialog({
  ref,
  index,
  quick,
  reduced,
  onClose,
  onSwitch,
}: {
  ref: Ref<HTMLDialogElement>
  index: number
  quick: boolean
  reduced: boolean
  onClose: () => void
  onSwitch: (index: number) => void
}) {
  const opened = projects[index]
  if (opened.id === 'glite')
    preload('/glite-room.glb', {
      as: 'fetch',
      crossOrigin: 'anonymous',
      fetchPriority: 'low',
    })
  const Story = stories[opened.id]
  const [loaded, markLoaded] = useState<number | null>(null)
  const onReady = useCallback(() => markLoaded(index), [index])
  return (
    <dialog
      open
      className={`project-dialog ${dialogSkin[opened.id] ?? ''} ${opened.id === 'sperasoft' ? '' : 'is-wide'} ${quick ? 'is-quick' : ''}`}
      ref={ref}
      onCancel={onClose}
      aria-labelledby="project-heading"
    >
      <div
        className="project-window-bar"
        data-loading={loaded !== index || undefined}
      >
        <span>
          {opened.name} · {opened.period}
        </span>
        <BarSteps index={index} onSwitch={onSwitch} />
        <button onClick={onClose} aria-label="Close project">
          <X size={19} />
        </button>
      </div>
      <Story reduced={reduced} onReady={onReady} />
      <StoryEnd index={index} onSwitch={onSwitch} />
      <nav
        className="dialog-nav"
        aria-label="Projects"
        style={{ '--step': index, '--accent': opened.color } as CSSProperties}
      >
        {projects.map((item, at) => {
          const Icon = icons[item.scene]
          return (
            <button
              key={item.id}
              onClick={() => onSwitch(at)}
              className={index === at ? 'current' : ''}
              aria-label={item.name}
              aria-current={index === at ? 'page' : undefined}
            >
              <Icon size={20} strokeWidth={1.65} aria-hidden />
              <span className="dialog-nav-name" aria-hidden>
                <ProjectMark project={item} />
                {item.name}
                <small>{item.period}</small>
              </span>
            </button>
          )
        })}
      </nav>
    </dialog>
  )
}
