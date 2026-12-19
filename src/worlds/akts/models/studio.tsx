'use client'

import { MeshBasicMaterial } from 'three'
import { Instanced, type Item, type Vec3 } from '../../../three/clay/primitives'
export { plum, brass as honey, ivory } from '../../../three/clay/finishes'
export const walnut = '#874134'
export const jade = '#18706b'
export const madder = '#b83743'
export const quarterTurn = Math.PI / 2

export function piece(
  color: string,
  position: Vec3,
  scale: number | Vec3,
  rotation?: Vec3,
): Item {
  return { color, position, scale, rotation }
}

const amber = new MeshBasicMaterial({ toneMapped: false })

export function Beads({
  items,
  lit = false,
}: {
  items: Item[]
  lit?: boolean
}) {
  return (
    <Instanced
      shape="bead"
      items={items}
      finish={lit ? amber : undefined}
      castShadow={!lit}
      receiveShadow={!lit}
    />
  )
}

export function studio() {
  const boxes: Item[] = []
  const slats: Item[] = []
  const cylinders: Item[] = []
  const beads: Item[] = []
  const lights: Item[] = []
  return { boxes, slats, cylinders, beads, lights }
}

export function Studio({ model }: { model: ReturnType<typeof studio> }) {
  const { boxes, slats, cylinders, beads, lights } = model
  return (
    <>
      {boxes.length > 0 && <Instanced items={boxes} />}
      {slats.length > 0 && (
        <Instanced shape="slab" items={slats} castShadow={false} />
      )}
      {cylinders.length > 0 && <Instanced shape="cylinder" items={cylinders} />}
      {beads.length > 0 && <Beads items={beads} />}
      {lights.length > 0 && <Beads items={lights} lit />}
    </>
  )
}
