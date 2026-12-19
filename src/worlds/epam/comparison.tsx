'use client'

import { ChevronsLeftRight } from 'lucide-react'
import { useFrame } from '@react-three/fiber'
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type RefObject,
} from 'react'
import type * as THREE from 'three'

export type Cut = RefObject<number>

export function Divider({
  onChange,
  reduced,
}: {
  onChange: (value: number) => void
  reduced: boolean
}) {
  const handle = useRef<HTMLInputElement>(null)
  const [percent, setPercent] = useState(reduced ? 50 : 0)
  const tween = useRef(0)
  useLayoutEffect(() => {
    handle.current?.focus({ preventScroll: true })
    if (reduced) return
    const start = performance.now()
    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 365))
      setPercent(Math.round(50 * t * t * (3 - 2 * t)))
      if (t < 1) tween.current = requestAnimationFrame(frame)
    }
    tween.current = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(tween.current)
  }, [reduced])
  useLayoutEffect(() => {
    onChange(percent / 100)
  }, [onChange, percent])

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const rect = event.currentTarget.parentElement!.getBoundingClientRect()
    const x = event.clientX - rect.left
    setPercent(Math.max(0, Math.min(100, Math.round((100 * x) / rect.width))))
  }

  return (
    <div
      className="e-divider"
      style={{ '--position': percent + '%' } as CSSProperties}
    >
      <div
        className="e-grip"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return
          cancelAnimationFrame(tween.current)
          event.currentTarget.setPointerCapture(event.pointerId)
          handle.current?.focus({ preventScroll: true })
        }}
        onPointerMove={drag}
      >
        <input
          ref={handle}
          type="range"
          aria-label="Reveal the microscope slide"
          aria-valuetext={`${percent}% slide, ${100 - percent}% kingdom`}
          min={0}
          max={100}
          value={percent}
          onChange={(event) => {
            cancelAnimationFrame(tween.current)
            setPercent(event.target.valueAsNumber)
          }}
        />
        <ChevronsLeftRight size={20} aria-hidden />
      </div>
    </div>
  )
}

// The microscope texture is already registered to this exact camera view.
// Crop the quad in clip space to leave the other half of the kingdom untouched.
export function Glass({
  cut,
  plate,
}: {
  cut: Cut
  plate: THREE.ShaderMaterial
}) {
  const mesh =
    useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>>(null)
  const { uMap, uGlass, uView, uSlide } = plate.uniforms
  useFrame(() => {
    const layer = mesh.current
    if (!layer) return
    layer.visible = cut.current > 0
    layer.material.uniforms.uCut.value = cut.current
  })
  return (
    <group renderOrder={10000}>
      <mesh ref={mesh} frustumCulled={false} renderOrder={10000}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          transparent
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
          uniforms={{ uMap, uGlass, uView, uSlide, uCut: { value: 0 } }}
          vertexShader={`
            varying vec2 vUv;
            uniform float uCut;
            void main() {
              vUv = vec2(uv.x * uCut,uv.y);
              gl_Position = vec4(vUv * 2. - 1.,0.,1.);
            }`}
          fragmentShader={`
            varying vec2 vUv;
            uniform sampler2D uMap;
            uniform vec4 uView;
            uniform vec2 uSlide;
            uniform vec3 uGlass;
            void main() {
              vec2 p = mix(uView.xy,uView.zw,vUv);
              vec2 inset = min(p,uSlide-p);
              float edge = smoothstep(0.,1800.,min(inset.x,inset.y));
              gl_FragColor = vec4(mix(uGlass, textureLod(uMap,vUv,0.).rgb, edge),1.);
              #include <colorspace_fragment>
            }`}
        />
      </mesh>
    </group>
  )
}
