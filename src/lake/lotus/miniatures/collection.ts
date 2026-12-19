import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { painted, type Sculptor } from './craft.ts'
import { glaze } from './glaze.ts'
import { desk, lantern } from './night-desk.ts'
import { observatory, microscope } from './observatory.ts'
import { shop, loom } from './atelier.ts'
import { orbit, prism } from './orbit.ts'
import { teacup } from './teacup.ts'
import { seedHead } from './seed-head.ts'
import { parts } from '../../../three/clay/joints.ts'
import { landing, opening } from './opening.ts'
import type { ProjectId } from '../../../lib/projects.ts'

const builds: Record<ProjectId, Sculptor> = {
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

export function miniature(id: ProjectId, color: string) {
  const still = painted(true),
    moving = painted(true)
  const sculpt = builds[id]
  const seams = [{ start: 0, panel: 0 }]
  const pose = sculpt(still, moving, (name) => {
    seams.push({ start: still.vertexCount, panel: parts.indexOf(name) })
  })
  const base = still.bake(),
    part = moving.bake()
  const actor = new THREE.Object3D()
  const { head, offset, clearance } = seedHead(base, part)
  const fixed = head.attributes.position.count + base.attributes.position.count
  const material = glaze(color, fixed, actor.matrix)
  const shape = mergeGeometries([head, base, part])!
  const joints = new Uint8Array(shape.attributes.position.count)
  for (const [i, seam] of seams.entries()) {
    const end = seams[i + 1]?.start ?? base.attributes.position.count
    joints.fill(
      seam.panel,
      head.attributes.position.count + seam.start,
      head.attributes.position.count + end,
    )
  }
  joints.fill(parts.indexOf('sign'), fixed)
  shape.setAttribute('joint', new THREE.BufferAttribute(joints, 1))
  const body = new THREE.Mesh(shape, material)
  const open = opening(id, material.uniforms.joints.value)
  body.position.copy(offset).negate()
  head.dispose()
  body.frustumCulled = false
  base.dispose()
  part.dispose()
  return {
    body,
    open,
    aim: landing(id),
    tick(t: number, attention: number, moon: number, approach = 0) {
      material.uniforms.moon.value = moon
      material.uniforms.attention.value = attention
      pose(actor, t, attention, approach)
      actor.updateMatrix()
      material.uniforms.actorNormal.value.getNormalMatrix(actor.matrix)
      return clearance(actor.matrix)
    },
    dispose() {
      body.geometry.dispose()
      material.dispose()
    },
  }
}
