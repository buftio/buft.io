'use client'

import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { createPortal, preload } from 'react-dom'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { eyeImage, lid } from '@/cameos/eye/lid'
import { Vector3 } from 'three'
import { projectPosition } from '@/lib/projects'
import { multiversePath } from '@/lib/site'
import { aboveWords, shortScreen } from './camera'
import type { Echo } from './reflection-material'
import './other-shore.css'

const EyePlate = dynamic(() => import('@/cameos/eye/plate'), { ssr: false })

function Blink() {
  return createPortal(
    <div className="echo-crossing" aria-hidden>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="none">
        <path d={lid(0)}>
          <animate
            attributeName="d"
            from={lid(1)}
            to={lid(0)}
            dur=".38s"
            fill="freeze"
          />
        </path>
        <path d={lid(0, true)} />
      </svg>
      <div className="echo-glimpse">
        <EyePlate />
      </div>
    </div>,
    document.body,
  )
}

function trace(link: HTMLAnchorElement, still: boolean): Echo {
  const point = new Vector3()
  const start = performance.now()
  let lastX = 0,
    lastY = 0,
    width = 0,
    height = 0
  return {
    trace(camera, size, missing) {
      const seconds = (performance.now() - start) / 1000
      const pulse = seconds % 17
      missing[1] = still ? 1 : Math.min(1, pulse * 2, Math.max(0, 11 - pulse))
      if (
        width === size.width &&
        height === size.height &&
        lastX === camera.position.x &&
        lastY === camera.position.y
      )
        return
      lastX = camera.position.x
      lastY = camera.position.y
      width = size.width
      height = size.height
      const portrait = aboveWords(size)
      const aspect = width / height
      const compact = !portrait && aspect < 1
      const flower = portrait || aspect < 1.42 ? 4 : 3
      point.fromArray(projectPosition(flower)).project(camera)
      const x = ((point.x + 1) * width) / 2
      const y = ((1 - point.y) * height) / 2
      const reach = Math.min(113, Math.max(56, height * 0.105))
      const side =
        !portrait &&
        !compact &&
        (width - x < reach * 0.78 || (height < 530 && flower === 3))
          ? -1
          : 1
      const inset = portrait
        ? 27
        : Math.max(27, Math.min(42, height * 0.031 + 4))
      const bank = Math.min(width - inset, x + side * reach)
      const feet =
        y -
        (compact
          ? 45
          : portrait
            ? Math.max(14, height * 0.021)
            : Math.max(22, height * 0.042))
      const offset = compact ? -26 : portrait ? 18 + 12 * shortScreen(size) : 5
      const pool = Math.min(width - 27, x + side * offset)
      const top =
        y +
        (compact
          ? 11
          : portrait
            ? Math.max(16, height * 0.021)
            : Math.max(20, height * 0.033))
      missing[0] = flower
      link.style.transform = `translate3d(${Math.round(bank)}px,${Math.round(feet)}px,0) translate(-50%,-100%)`
      link.style.setProperty('--dx', Math.round(pool - bank) + 'px')
      link.style.setProperty('--dy', Math.round(top - feet) + 'px')
      link.style.setProperty('--side', String(side))
      link.style.visibility = 'visible'
    },
  }
}

export default function OtherShore({
  flat,
  reduced,
  onFollow,
  setEcho,
}: {
  flat: boolean
  reduced: boolean
  onFollow: () => void
  setEcho: (echo?: Echo) => void
}) {
  const door = useRef<HTMLAnchorElement>(null)
  const [closing, close] = useState(false)
  const router = useRouter()
  useLayoutEffect(() => {
    const link = door.current
    if (!link || flat) return
    setEcho(trace(link, reduced))
    return () => setEcho(undefined)
  }, [flat, reduced, setEcho])

  useLayoutEffect(() => {
    if (!closing) return
    const crossing = window.setTimeout(() => router.push(multiversePath), 380)
    return () => window.clearTimeout(crossing)
  }, [closing, router])
  function follow(e: MouseEvent<HTMLAnchorElement>) {
    if (
      e.button ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.defaultPrevented
    )
      return
    e.preventDefault()
    if (closing) return
    onFollow()
    if (reduced) return router.push(multiversePath)
    preload(eyeImage, { as: 'image', fetchPriority: 'high' })
    router.prefetch(multiversePath)
    close(true)
  }
  return (
    <>
      {closing && <Blink />}
      <a
        className={flat ? 'lake-echo lake-echo-print' : 'lake-echo'}
        href={multiversePath}
        ref={door}
        onClick={follow}
        draggable={false}
        aria-label="Follow the footprints into Someone Always Blinks"
      >
        <span aria-hidden="true" className="echo-pool" />
        {[0, 1, 2, 3].map((i) => (
          <span
            aria-hidden="true"
            key={i}
            className={'echo-step echo-step-' + i}
          >
            <svg viewBox="0 0 20 32" fill="currentColor">
              <path d="M5.1 19C3.8 14.9 1.4 11.1 2.8 6.2 4.4.6 12-1.1 15.3 4.7 18.3 10.2 17.8 16 15 19.1L5.1 19Z M5.3 21.7H15.2V26.4Q14.7 31 10.6 30.9Q5.1 31.3 5.3 26Z" />
            </svg>
          </span>
        ))}
        <span aria-hidden="true" className="echo-walker" />
      </a>
    </>
  )
}
