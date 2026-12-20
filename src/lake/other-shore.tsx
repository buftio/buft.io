'use client'

import { useLayoutEffect, useRef, type MouseEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Vector3 } from 'three'
import { projectPosition } from '@/lib/projects'
import { multiversePath } from '@/lib/site'
import { aboveWords, shortScreen } from './camera'
import type { Echo } from './reflection-material'
import './other-shore.css'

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
      const flower = portrait || width / height < 1.14 ? 4 : 3
      point.fromArray(projectPosition(flower)).project(camera)
      const x = ((point.x + 1) * width) / 2
      const y = ((1 - point.y) * height) / 2
      const reach = Math.min(113, Math.max(56, height * 0.105))
      const side = !portrait && width - x < reach * 0.78 ? -1 : 1
      const bank = Math.min(width - 27, x + side * reach)
      const feet =
        y -
        (portrait ? Math.max(14, height * 0.021) : Math.max(22, height * 0.042))
      const pool = x + side * (5 + (portrait ? 17 * shortScreen(size) : 0))
      const top =
        y +
        (portrait ? Math.max(19, height * 0.029) : Math.max(20, height * 0.033))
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
  const blink = useRef<Animation | null>(null)
  const router = useRouter()
  useLayoutEffect(() => {
    const link = door.current
    if (!link || flat) return
    setEcho(trace(link, reduced))
    return () => setEcho(undefined)
  }, [flat, reduced, setEcho])

  useLayoutEffect(
    () => () => {
      blink.current?.cancel()
    },
    [],
  )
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
    if (blink.current) return
    const root = e.currentTarget.closest('main')
    function cross() {
      onFollow()
      router.push(multiversePath)
    }
    if (reduced || !root?.animate) return cross()
    router.prefetch(multiversePath)
    const close = root.animate(
      [
        { clipPath: 'ellipse(96vw 90dvh at 50vw 50dvh)' },
        { clipPath: 'ellipse(70vw 26dvh at 50vw 54dvh)', offset: 0.56 },
        { clipPath: 'ellipse(62vw 0dvh at 50vw 60dvh)' },
      ],
      { duration: 380, easing: 'ease-in-out', fill: 'forwards' },
    )
    blink.current = close
    close.onfinish = cross
  }
  return (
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
        <span aria-hidden="true" key={i} className={'echo-step echo-step-' + i}>
          <svg viewBox="0 0 20 32" fill="currentColor">
            <path d="M5.1 19C3.8 14.9 1.4 11.1 2.8 6.2 4.4.6 12-1.1 15.3 4.7 18.3 10.2 17.8 16 15 19.1L5.1 19Z M5.3 21.7H15.2V26.4Q14.7 31 10.6 30.9Q5.1 31.3 5.3 26Z" />
          </svg>
        </span>
      ))}
      <span aria-hidden="true" className="echo-walker" />
    </a>
  )
}
