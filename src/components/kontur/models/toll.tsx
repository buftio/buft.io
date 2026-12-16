'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { type Group, Vector3 } from 'three'
import { isOpen } from '../factory'
import type { ModelProps } from './kit'

/** The customs officer's speech bubble: pops up asking for money whenever something bumps the closed border. */
export function Toll({ game }: ModelProps) {
  const anchor = useRef<Group>(null)
  const gl = useThree((state) => state.gl)
  const point = useMemo(() => new Vector3(), [])
  const holder = useMemo(() => {
    const element = document.createElement('div')
    element.style.cssText =
      'position:absolute;top:0;left:0;z-index:4;pointer-events:none'
    const bubble = element.appendChild(document.createElement('div'))
    bubble.className = 'k-toll'
    bubble.setAttribute('aria-hidden', 'true')
    bubble.textContent = '1 gold · 6 seconds'
    return element
  }, [])

  useEffect(() => {
    gl.domElement.parentNode?.appendChild(holder)
    return () => holder.remove()
  }, [gl, holder])

  useFrame(({ camera, size }) => {
    const g = game.current
    const age = g.time - g.denied
    holder.firstElementChild?.classList.toggle(
      'is-on',
      !isOpen(g) && age >= 0 && age < 1.6,
    )
    if (!anchor.current) return
    camera.updateMatrixWorld()
    anchor.current.getWorldPosition(point).project(camera)
    const x = ((point.x + 1) / 2) * size.width
    const y = ((1 - point.y) / 2) * size.height
    holder.style.transform = `translate3d(${x}px,${y}px,0)`
  })

  return <group ref={anchor} position={[0.55, 1.75, -0.58]} />
}
