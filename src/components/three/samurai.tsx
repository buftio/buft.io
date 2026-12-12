'use client'

import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useLayoutEffect, useMemo } from 'react'
import * as THREE from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

export function Samurai({
  reduced,
  onDraw,
}: {
  reduced: boolean
  onDraw: () => void
}) {
  const source = useGLTF('/sitting.glb')
  const scene = useMemo(() => {
    const result = clone(source.scene)
    result.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const material = (object.material as THREE.MeshStandardMaterial).clone()
      material.emissiveIntensity = 0.08
      material.roughness = 0.72
      material.metalness = 0.28
      object.material = material
      object.onAfterRender = onDraw
    })
    return result
  }, [source.scene, onDraw])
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
  useFrame((_, delta) => {
    if (!reduced) mixer.update(Math.min(delta, 0.05))
  })
  return <primitive object={scene} />
}

export function Rock() {
  const source = useGLTF('/rock.glb')
  const scene = useMemo(() => {
    const result = source.scene.clone(true)
    result.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const material = (object.material as THREE.MeshStandardMaterial).clone()
      material.color.set('#514341')
      material.roughness = 0.93
      object.material = material
    })
    return result
  }, [source.scene])
  return (
    <primitive
      object={scene}
      scale={2}
      position={[-1.8, -0.9, -0.3]}
      rotation={[0, (7 * Math.PI) / 4, 0]}
    />
  )
}
