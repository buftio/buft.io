import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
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
  const base = still.bake(),
    part = moving.bake()
  const actor = new THREE.Object3D()
  const material = glaze(color, base.attributes.position.count, actor.matrix)
  const body = new THREE.Mesh(mergeGeometries([base, part])!, material)
  body.frustumCulled = false
  base.dispose()
  part.dispose()
  return {
    body,
    tick(t: number, attention: number, moon: number) {
      material.uniforms.moon.value = moon
      material.uniforms.attention.value = attention
      pose(actor, t, attention)
      actor.updateMatrix()
      material.uniforms.actorNormal.value.getNormalMatrix(actor.matrix)
    },
    dispose() {
      body.geometry.dispose()
      material.dispose()
    },
  }
}
