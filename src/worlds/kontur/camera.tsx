'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { Vector3 } from 'three'
import { followRocket } from './flight'
import type { Game } from './factory'
import { H, W, sites, toWorld } from './map'

const goal = new Vector3()
const target = new Vector3()

type Focus = { x: number; z: number; zoom: number; speed: number }

function focusOf(game: Game, tall: boolean, aspect: number): Focus {
  if (!game.registered) {
    const lot = sites.business
    const [x, z] = toWorld(lot.x + 0.5, lot.y + 0.5)
    const wide = Math.min(0.48, Math.max(0, aspect - 1.6))
    return tall
      ? { x: x + 0.8, z: z - 3.95, zoom: 0.88, speed: 3 }
      : {
          x: x + 0.99,
          z: z - 1.88 - wide * 5,
          zoom: 0.732 + wide * 0.4,
          speed: 3,
        }
  }
  if (tall && !game.minted)
    return { x: -4.95, z: -1.43, zoom: 0.799, speed: 2.64 }
  return tall
    ? { x: 1.2, z: -0.94, zoom: 1, speed: 1.6 }
    : { x: 0, z: 0.4, zoom: 1, speed: 1.6 }
}

/** Hold a steady frame as the player connects the routes. */
export function Rig({
  game,
  reduced,
}: {
  game: RefObject<Game>
  reduced: boolean
}) {
  const look = useRef<Vector3 | null>(null)
  const canvas = useThree((state) => state.gl.domElement)
  const room = useRef({ top: 0, bottom: 0 })
  useLayoutEffect(() => {
    const stage = canvas.closest('.k-stage')
    const step = stage?.querySelector('.k-step')
    if (!stage || !step) return
    let hud: Element | null = null
    const observer = new ResizeObserver(() => {
      if (!game.current.registered) return
      const box = canvas.getBoundingClientRect()
      room.current.top = step.getBoundingClientRect().bottom - box.top + 12
      if (!hud) {
        hud = stage.querySelector('.k-hud')
        if (hud) observer.observe(hud)
      }
      const hudTop = hud?.getBoundingClientRect().top
      room.current.bottom =
        hudTop !== undefined && hudTop > box.top + box.height / 2
          ? box.bottom - hudTop + 10
          : 0
    })
    observer.observe(canvas)
    observer.observe(step)
    return () => observer.disconnect()
  }, [canvas, game])
  const shift = useRef<{ x: number; y: number } | null>(null)
  useFrame(({ camera, size }, dt) => {
    const aspect = size.width / Math.max(1, size.height)
    const half = Math.tan((20 * Math.PI) / 180)
    const tall = aspect < 0.8
    const [across, along] = tall ? [H, W] : [W, H]
    const playing = game.current.registered
    const harbor = playing && tall ? (game.current.minted ? 0.98 : 2.42) : 0
    const fitWidth = (across / 2 + 1.1 + harbor) / (half * aspect)
    const { top, bottom } = room.current
    const free = playing ? Math.max(0.48, 1 - (top + bottom) / size.height) : 1
    const fitHeight = (along / 2 + 1.4) / (half * free)
    const distance = Math.max(fitWidth, fitHeight * (tall ? 0.86 : 0.83))
    const focus = focusOf(game.current, tall, aspect)
    const d = distance * focus.zoom
    const base = focus.zoom === 1 ? [0, tall ? focus.z : 0] : [focus.x, focus.z]
    if (tall && !playing)
      goal.set(base[0] + d * 0.756, d * 0.646, base[1] - d * 0.295)
    else if (tall) goal.set(base[0] + d * 0.574, d * 0.819, base[1])
    else if (!playing)
      goal.set(base[0] + d * 0.238, d * 0.592, base[1] + d * 0.77)
    else goal.set(base[0], d * 0.819, base[1] + d * 0.574)
    target.set(focus.x, 0, focus.z)
    const current = game.current
    const ride =
      !reduced && current.launched
        ? followRocket(
            current.time - current.at.launched,
            tall,
            aspect,
            goal,
            target,
          )
        : 0
    if (!look.current) {
      look.current = target.clone()
      camera.position.copy(goal)
    }
    const k =
      reduced || ride ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * focus.speed)
    camera.position.lerp(goal, k)
    look.current.lerp(target, k)
    camera.lookAt(look.current)
    const x = !playing && aspect > 1 ? -size.width * 0.095 : 0
    const y = playing
      ? ((bottom - top) / 2) * (1 - ride)
      : aspect <= 1
        ? size.height * 0.13
        : 0
    const offset = (shift.current ??= { x, y })
    offset.x += (x - offset.x) * k
    offset.y += (y - offset.y) * k
    if (Math.abs(offset.x - x) < 0.1) offset.x = x
    if (Math.abs(offset.y - y) < 0.1) offset.y = y
    if (
      camera.view?.offsetX !== offset.x ||
      camera.view.offsetY !== offset.y ||
      camera.view.fullWidth !== size.width ||
      camera.view.fullHeight !== size.height
    ) {
      camera.setViewOffset(
        size.width,
        size.height,
        offset.x,
        offset.y,
        size.width,
        size.height,
      )
    }
    camera.updateMatrixWorld()
  })
  return null
}
