'use client'

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { animated, state, tick } from './fortress-shade'
import { CELL, type Point, type War } from '../../../lib/dawnhold/sim.ts'
import { CRYSTAL } from './capital'
import { CASTLES, siteAt } from '../../../lib/dawnhold/sites.ts'
import { castleShape, CROWN } from './warm'

const CASTLE = 900
const CAPITAL = 1250
const PITCH = new THREE.Quaternion().setFromEuler(
  new THREE.Euler((50 * Math.PI) / 180, 0, 0),
)
const TURN = PITCH.clone().multiply(
  new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -0.19),
)
export const beacon = new THREE.Vector3(...CRYSTAL)
  .multiplyScalar(CAPITAL)
  .applyQuaternion(TURN)
const FLAT = new THREE.Quaternion()
const place = new THREE.Matrix4()
const at = new THREE.Vector3()
const size = new THREE.Vector3()
const NEAR = 4000
const LIT = new THREE.Color('#ffffff')
const DARK = new THREE.Color('#6f6679')
const BLIGHT = Math.ceil(2400 / CELL)

function blighted(war: War, c: Point) {
  const [cx, cy] = [Math.floor(c.x / CELL), Math.floor(c.y / CELL)]
  for (let dy = -BLIGHT; dy <= BLIGHT; dy += 2)
    for (let dx = -BLIGHT; dx <= BLIGHT; dx += 2) {
      const [x, y] = [cx + dx, cy + dy]
      if (
        x < 0 ||
        y < 0 ||
        x >= war.cols ||
        y >= war.rows ||
        dx * dx + dy * dy > BLIGHT * BLIGHT
      )
        continue
      const i = y * war.cols + x
      if (war.seen[i] && war.corrupt[i] > 0.3) return true
    }
  return false
}

const alarmed = (war: War, c: Point) =>
  war.squads.some(
    (s) => s.fighting && Math.hypot(s.x - c.x, s.y - c.y) < NEAR,
  ) || blighted(war, c)

export function Base({
  war,
  dawn,
  reduced,
}: {
  war: War
  dawn: RefObject<number>
  reduced: boolean
}) {
  const count = war.castles.length
  const kinds = useMemo(
    () =>
      war.castles.map((c) => {
        const id = siteAt(CASTLES, c)?.id ?? ''
        const shape = castleShape(id)
        shape.setAttribute('aState', state(1, [1, 1, 0]))
        return { shape, size: id === CROWN ? CAPITAL : CASTLE }
      }),
    [war],
  )
  const look = useMemo(() => animated(0.6), [])
  useEffect(
    () => () =>
      [look, ...kinds.map((k) => k.shape)].forEach((x) => x.dispose()),
    [kinds, look],
  )
  const castles = useRef<(THREE.InstancedMesh | null)[]>([])
  const shadows = useRef<THREE.InstancedMesh>(null)
  const checked = useRef(-1)

  useFrame((frame) => {
    const t = reduced ? 0 : frame.clock.elapsedTime
    const check = frame.clock.elapsedTime - checked.current > 0.5
    if (check) checked.current = frame.clock.elapsedTime
    war.castles.forEach((c, k) => {
      const mesh = castles.current[k]
      if (!mesh) return
      tick(mesh, t)
      if (check) {
        const alarm = mesh.geometry.getAttribute(
          'aState',
        ) as THREE.InstancedBufferAttribute
        alarm.setXYZ(0, 1, c.lit ? 1 : 0, c.lit && alarmed(war, c) ? 1 : 0)
        alarm.needsUpdate = true
      }
      const s = c.known && c.x <= dawn.current ? kinds[k].size : 0
      mesh.visible = s > 0
      mesh.setColorAt(0, c.lit ? LIT : DARK)
      const bob = 1 + 0.015 * Math.sin(t * 2 + k)
      mesh.setMatrixAt(
        0,
        place.compose(
          at.set(c.x, -c.y, 0),
          s === CAPITAL ? TURN : PITCH,
          size.set(s, s * bob, s),
        ),
      )
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      shadows.current?.setMatrixAt(
        k,
        place.compose(
          at.set(c.x + 0.17 * s, -c.y - 0.19 * s, 0),
          FLAT,
          size.set(1.99 * s, 1.67 * s, 1),
        ),
      )
    })
    if (shadows.current) shadows.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <instancedMesh
        ref={shadows}
        args={[undefined, undefined, count]}
        frustumCulled={false}
        renderOrder={57}
      >
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          vertexShader={`varying vec2 v;
            void main(){
              v=position.xy;
              gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
            }`}
          fragmentShader={`varying vec2 v;
            void main(){
              float d=dot(v,v);
              float contact=1.-smoothstep(.19,.49,d);
              float penumbra=1.-smoothstep(.23,1.,d);
              gl_FragColor=vec4(.115,.033,.18,.39*contact+.36*penumbra);
            }`}
          transparent
          depthTest={false}
          depthWrite={false}
        />
      </instancedMesh>
      {kinds.map(({ shape }, k) => (
        <instancedMesh
          key={k}
          ref={(mesh) => {
            castles.current[k] = mesh
          }}
          args={[shape, look, 1]}
          frustumCulled={false}
          renderOrder={58}
        />
      ))}
    </group>
  )
}
