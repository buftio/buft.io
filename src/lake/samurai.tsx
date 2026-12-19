'use client'

import { useFrame, useLoader, type ThreeEvent } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { models, warmModels } from './lake-models'
import { rockModel, sittingModel } from '@/lib/models'
import { useStoneDoor, type StoneLink } from './stone-door'
import type { Ripples } from './ripples'
import { backlight, type LakeSky } from './sunset'
import { useVisitor, type VisitorButton } from './visitor'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

class LakeLoader extends GLTFLoader {
  override load(
    ...[url, done, progress, fail]: Parameters<GLTFLoader['load']>
  ) {
    const pending = warmModels()
    const request = pending.get(url)
    if (!request) return super.load(url, done, progress, fail)
    pending.delete(url)
    request
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load ' + url)
        return this.parseAsync(await response.arrayBuffer(), '/')
      })
      .then(done, fail)
  }
}

const loader = new LakeLoader().setMeshoptDecoder(MeshoptDecoder)
if (typeof window !== 'undefined')
  for (const model of models) useLoader.preload(loader, model)

export function clearModels() {
  for (const model of models) useLoader.clear(loader, model)
}

export function Samurai({
  sky,
  reduced,
  onDraw,
  visitor,
  ripples,
}: {
  visitor: VisitorButton
  ripples: Ripples
  reduced: boolean
  sky: LakeSky
  onDraw: () => void
}) {
  const source = useLoader(loader, sittingModel)
  const scene = useMemo(() => {
    const result = clone(source.scene)
    result.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const material = (object.material as THREE.MeshStandardMaterial).clone()
      material.emissiveIntensity = 0.08
      material.roughness = 0.72
      material.metalness = 0.28
      backlight(material, sky)
      object.material = material
      object.onAfterRender = onDraw
    })
    return result
  }, [source.scene, onDraw, sky])
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  useLayoutEffect(() => {
    const clip = source.animations[0]
    if (!clip) return
    const action = mixer.clipAction(clip)
    action.play()
    mixer.update(0)
    return () => {
      action.stop()
      mixer.uncacheRoot(scene)
    }
  }, [mixer, scene, source.animations])
  useVisitor(scene, mixer, visitor, sky, ripples, reduced)
  return <primitive object={scene} />
}

function blockHitsBehindRock(event: ThreeEvent<MouseEvent>) {
  event.stopPropagation()
}

export function Rock({
  ripples,
  link,
  reduced,
  sky,
}: {
  ripples: Ripples
  link: StoneLink
  reduced: boolean
  sky: LakeSky
}) {
  const source = useLoader(loader, rockModel)
  const scene = useMemo(() => {
    const result = source.scene.clone(true)
    result.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const material = (object.material as THREE.MeshStandardMaterial).clone()
      material.color.set('#989fc4')
      backlight(material, sky, true)
      material.roughness = 0.93
      object.material = material
    })
    return result
  }, [source.scene, sky])
  const rock = useRef<THREE.Group>(null)
  useStoneDoor(scene, link, reduced, ripples)
  useFrame(() => {
    const lift = THREE.MathUtils.smoothstep(sky.arrival.value, 0.025, 0.405)
    rock.current!.position.y = -0.9 - 2.26 * (1 - lift)
  })
  return (
    <primitive
      ref={rock}
      object={scene}
      onPointerOver={blockHitsBehindRock}
      onClick={blockHitsBehindRock}
      scale={2}
      position={[-1.8, -0.9, -0.3]}
      rotation={[0, (7 * Math.PI) / 4, 0]}
    />
  )
}
