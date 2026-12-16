import * as THREE from 'three'
import { clay, type Sculptor } from './craft'
import { glaze } from './glaze'
import { desk, lantern } from './night-desk'
import { observatory, microscope } from './observatory'
import { shop, loom } from './atelier'
import { orbit, prism } from './orbit'
import { teacup } from './teacup'

const builds: Record<string, Sculptor> = {
  glite: teacup,
  quantori: observatory,
  yandex: desk,
  marketdata: lantern,
  epam: microscope,
  akts: loom,
  kontur: shop,
  sperasoft: orbit,
  lumiprobe: prism,
}

export function miniature(id: string, color: string) {
  const still = clay(true),
    moving = clay(true)
  const sculpt = builds[id]
  if (!sculpt) return null
  const pose = sculpt(still, moving)
  const body = new THREE.Group()
  const material = glaze(color)
  const base = new THREE.Mesh(still.bake(), material),
    actor = new THREE.Mesh(moving.bake(), material)
  body.add(base, actor)
  return {
    body,
    tick(t: number, attention: number, moon: number) {
      material.uniforms.moon.value = moon
      material.uniforms.attention.value = attention
      pose(actor, t, attention)
    },
    dispose() {
      base.geometry.dispose()
      actor.geometry.dispose()
      material.dispose()
    },
  }
}
