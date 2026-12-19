import { useThree } from '@react-three/fiber'
import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { Mesh, type Group, type Texture } from 'three'

// The first page of the puzzle is also the sheet that folds in the lab.
// Keep it off camera and spread the uploads over the time spent solving.
export function Delivery({
  children,
  waiting,
  room,
  night,
}: {
  children: ReactNode
  waiting: boolean
  room: RefObject<Group | null>
  night: RefObject<Group | null>
}) {
  const root = useRef<Group>(null)
  const get = useThree((s) => s.get)
  useEffect(() => {
    const stage = root.current
    const lab = room.current
    const outside = night.current
    if (!waiting || !stage || !lab || !outside) return
    const { gl, camera, scene } = get()
    const textures = new Set<Texture>()
    stage.traverse((node) => {
      if (!(node instanceof Mesh)) return
      const { map, emissiveMap } = node.material
      if (map) textures.add(map)
      if (emissiveMap) textures.add(emissiveMap)
    })
    // The lab takes its point lights with it when the camera moves outside.
    // Start the fold shaders first and leave time for them to link while we
    // upload the paper and chart. Prepare the night lighting last.
    const queue = [
      () => gl.compile(stage, camera, scene),
      ...[...textures].map((texture) => () => gl.initTexture(texture)),
      () => {
        const visible = lab.visible
        lab.visible = false
        try {
          gl.compile(outside, camera, scene)
        } finally {
          lab.visible = visible
        }
      },
    ]
    let frame = requestAnimationFrame(prepare)
    function prepare() {
      queue.shift()?.()
      if (queue.length) frame = requestAnimationFrame(prepare)
    }
    return () => cancelAnimationFrame(frame)
  }, [get, waiting, room, night])
  return (
    <group ref={root} visible={!waiting}>
      {children}
    </group>
  )
}
