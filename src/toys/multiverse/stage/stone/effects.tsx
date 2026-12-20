import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import type { XYZ } from '@/three/clay/shaded/model'
import type { Run } from '../../run'
import { Halo, ease } from '../craft'

// A resumed game opens on the settled pose, even if the last action was a lighting cue.
export function useElapsed(run: Run, active: boolean) {
  const start = useRef(active ? -100 : null)
  useLayoutEffect(() => {
    if (!active) start.current = null
    else start.current ??= run.t
  }, [active, run])
  return () =>
    start.current === null
      ? -1
      : run.view.settings.reduced
        ? 100
        : run.t - start.current
}

export function Smoke({
  time,
  at,
  size,
}: {
  time: () => number
  at: XYZ
  size: number
}) {
  const pivot = useRef<T.Group>(null)
  const shader = useRef<T.ShaderMaterial>(null)
  const u = useMemo(() => ({ now: { value: 0 } }), [])
  useFrame(({ camera }) => {
    const s = time()
    if (!pivot.current || !shader.current) return
    pivot.current.visible = s >= 0 && s < 2
    pivot.current.quaternion.copy(camera.quaternion)
    shader.current.uniforms.now.value = s
  })
  return (
    <group ref={pivot} position={at} scale={size}>
      <mesh position-y={0.46} renderOrder={30}>
        <planeGeometry />
        <shaderMaterial
          transparent
          depthWrite={false}
          ref={shader}
          uniforms={u}
          vertexShader={`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`varying vec2 q; uniform float now;
          void main(){
            float y=q.y-.038;
            float ride=now-y*.96;
            float w=.008+.077*y;
            float x=q.x-.5-.185*y*y-.047*sin(y*14.-now*5.2)*y-.16*y*sin(y*6.-now*2.7);
            x+=.65*w*sin(28.*y-now*7.+x*43.);
            float a=exp(-x*x/(w*w))*(.55+.32*cos(y*6.+now));
            a*=smoothstep(.0,.16,ride)*(1.-smoothstep(.24,1.,ride))*smoothstep(.0,.06,y)*(1.-smoothstep(.0,.86,y));
            gl_FragColor=vec4(.79,.88,1.,a*.79);
          }`}
        />
      </mesh>
    </group>
  )
}

type ArcProps = {
  progress: () => number
  from: XYZ
  to: XYZ | ((end: T.Vector3) => void)
  height: number
  scale: number
}

export function Spark({ progress, from, to, height, scale }: ArcProps) {
  const head = useRef<T.Group>(null)
  const tail = useRef<T.InstancedMesh>(null)
  const tip = useMemo(() => new T.Vector3(), [])
  const dot = useRef(new T.Object3D())
  const count = 56
  useFrame(() => {
    const u = progress()
    const fire = head.current
    const trail = tail.current
    if (!fire || !trail) return
    fire.visible = trail.visible = u >= 0 && u <= 1.38
    if (!fire.visible) return
    if (typeof to === 'function') to(tip)
    else tip.set(...to)
    const path = (p: T.Vector3, t: number) => {
      const k = ease(t)
      p.set(...from).lerp(tip, k)
      p.y += height * Math.sin(k * Math.PI)
      p.z += 0.048 * scale * Math.sin(k * Math.PI * 2)
    }
    path(fire.position, u)
    const w = ease(u, 0, 0.12) * (1 - ease(u, 1.02, 1.38))
    fire.scale.setScalar(scale * w * (1 + 0.26 * ease(u, 0.8, 1)))
    for (let i = 0; i < count; i++) {
      const age = i / count
      const fleck = dot.current
      path(fleck.position, u - age * 0.39)
      const r = scale * age * age * (0.13 + 0.24 * ease(u, 1, 1.38))
      fleck.position.x += r * Math.sin(7.19 * i + u * 4)
      fleck.position.y += r * Math.cos(17.9 * i + u * 6.72)
      fleck.position.z += r * Math.sin(2.1 * i + u * 3.9)
      fleck.scale.setScalar(
        scale * w * (0.012 + 0.007 * Math.sin(i * 3.57)) * (1 - age * 0.72),
      )
      fleck.updateMatrix()
      trail.setMatrixAt(i, fleck.matrix)
    }
    trail.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <group ref={head}>
        <mesh>
          <icosahedronGeometry args={[0.037, 1]} />
          <meshBasicMaterial color="#ffffc7" />
        </mesh>
        <Halo at={[0, 0, 0]} size={0.62} color="#ffad32" strength={1.78} />
      </group>
      <instancedMesh
        ref={tail}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffc451" />
      </instancedMesh>
    </>
  )
}
