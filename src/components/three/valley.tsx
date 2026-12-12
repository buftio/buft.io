'use client'

import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const landscape = `
  varying vec2 coord;
  uniform sampler2D painting;
  uniform vec2 offset;
  uniform float aspect;
  uniform float time;
  uniform vec3 drop;
  uniform float phone;
  uniform float moon;
  void main() {
    float width = clamp(aspect * .5, .17, .992);
    float height = min(1., 2. / aspect);
    vec2 uv = (coord - vec2(mix(.66,.54,phone), .69)) * vec2(width,height) + vec2(.657,.69);
    uv += offset * min(.42, 1. - width);
    uv.y += phone * -.114;
    float lake = smoothstep(.0,.15,.457-uv.y);
    float shine = 0.;
    if (lake > 0.) {
      float y = uv.y * 660.;
      float x = uv.x * 60.;
      float wave = sin(y + 1.7*time + sin(x*.34 + y*.31)) + .55*sin(y*2.13 - time + x);
      uv += vec2(.0028*wave, .0015*sin(x*.3 + wave + time)) * lake;
      vec2 delta = (coord-drop.xy)*vec2(aspect, 3.);
      float age = time - drop.z;
      float d = length(delta)-.23*age;
      float ring = exp(-abs(d)*26.) * max(0.,1.-age*.55);
      shine = ring * (.5+.5*cos(d*170.));
      uv.y += .018*ring*sin(d*170.);
    }
    vec3 color = texture2D(painting, uv).rgb;
    if (moon>0.) {
      float value=dot(color,vec3(.36,.52,.12));
      vec3 dusk=mix(vec3(.024,.032,.106), vec3(.22,.45,.86),value*value);
      dusk+=vec3(.18,.24,.31)*value*value*value;
      dusk+=vec3(.64,.51,.32)*smoothstep(.68,.89,value);
      float lights=smoothstep(.51,.79,value)*smoothstep(.76,.82,uv.x)*(1.-smoothstep(.58,.63,uv.y));
      color=mix(color,mix(dusk,color,lights),moon);
    }
    color += lake * vec3(.53,.36,.18) * shine;
    gl_FragColor = vec4(color,1.);
  }`

export function Valley({
  reduced,
  night,
}: {
  reduced: boolean
  night: boolean
}) {
  const painting = useLoader(THREE.TextureLoader, '/valley.webp')
  const canvas = useThree((s) => s.gl.domElement)
  const shader = useRef<THREE.ShaderMaterial>(null)
  const initial = useMemo(
    () => ({
      painting: { value: painting },
      offset: { value: new THREE.Vector2() },
      aspect: { value: 1 },
      moon: { value: 0 },
      phone: { value: 0 },
      time: { value: 0 },
      drop: { value: new THREE.Vector3(0, 0, -4) },
    }),
    [painting],
  )
  useEffect(() => {
    if (reduced) return
    const tap = (e: MouseEvent) => {
      if (!shader.current) return
      const uniforms = shader.current.uniforms
      const b = canvas.getBoundingClientRect()
      uniforms.drop.value.set(
        (e.clientX - b.x) / b.width,
        1 - (e.clientY - b.y) / b.height,
        uniforms.time.value,
      )
    }
    canvas.addEventListener('click', tap)
    return () => canvas.removeEventListener('click', tap)
  }, [canvas, reduced])
  useFrame(({ size, pointer, camera }, dt) => {
    const uniforms = shader.current!.uniforms
    uniforms.moon.value = reduced
      ? Number(night)
      : THREE.MathUtils.damp(uniforms.moon.value, Number(night), 3.6, dt)
    uniforms.aspect.value = size.width / size.height
    uniforms.phone.value = Number(
      (size.width < 700 || size.width / size.height < 0.94) &&
        size.height > 500,
    )
    if (!reduced) uniforms.time.value += Math.min(0.05, dt)
    const v = uniforms.offset.value
    v.x = THREE.MathUtils.damp(
      v.x,
      reduced ? 0 : pointer.x * 0.018 + (camera.position.x + 6.5) * 0.004,
      3,
      dt,
    )
  })
  return (
    <mesh frustumCulled={false} renderOrder={-20}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        depthTest={false}
        depthWrite={false}
        ref={shader}
        uniforms={initial}
        vertexShader={`varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}`}
        fragmentShader={landscape}
      />
    </mesh>
  )
}

export function Reflection({
  reduced,
  stone = false,
}: {
  reduced: boolean
  stone?: boolean
}) {
  const ref = useRef<THREE.ShaderMaterial>(null)
  useFrame((_, dt) => {
    if (!reduced && ref.current)
      ref.current.uniforms.time.value += Math.min(dt, 0.05)
  })
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position-y={stone ? -1.52 : -0.025}
      scale={stone ? 7 : 4.8}
      renderOrder={-2}
    >
      <planeGeometry />
      <shaderMaterial
        ref={ref}
        transparent
        depthWrite={false}
        uniforms={{ time: { value: 0 }, stone: { value: stone } }}
        vertexShader={`varying vec2 coord; void main(){coord=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`
        varying vec2 coord;
        uniform float time;
        uniform bool stone;
        void main(){
          float r=length(coord);
          float d=r+.003*sin(coord.y*165.+time*1.7)+.004*cos(coord.x*47.-time);
          float light = 1.-smoothstep(.08,.48,d);
          float phase = (d-time*.018)*78.;
          float ripple = (stone ? .48 : .82) * pow(.5+.5*sin(phase),15.) * smoothstep(.12,.28,d);
          float glow = stone ? 0. : .78*(1.-smoothstep(.01,.22,r));
          vec3 tint = mix(vec3(.062,.018,.044),vec3(1.,.32,.064),glow);
          gl_FragColor=vec4(mix(tint,vec3(1.,.67,.34),ripple),light*(.94+ripple*.3));
        }`}
      />
    </mesh>
  )
}

function maple() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.85)
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.65
    const line = (t: number, l: number) =>
      shape.lineTo(Math.sin(a + t) * l, Math.cos(a + t) * l)
    const h = 1 - Math.abs(i) * 0.16
    line(-0.36, 0.24)
    line(-0.3, h * 0.66)
    line(-0.18, h * 0.58)
    line(0, h)
    line(0.18, h * 0.58)
    line(0.3, h * 0.66)
    line(0.36, 0.24)
  }
  shape.lineTo(0.05, -0.85)
  return shape
}

export function Leaves({ reduced }: { reduced: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const clock = useRef(0)
  const leaf = useMemo(() => new THREE.Object3D(), [])
  const shape = useMemo(() => maple(), [])
  useFrame((_, dt) => {
    const batch = mesh.current
    if (!batch) return
    if (!reduced) clock.current += Math.min(0.05, dt)
    const t = clock.current
    for (let i = 0; i < batch.count; i++) {
      const a = i * 2.39996
      const r = 3 + ((i * 7.79) % 6)
      const y = (i * 4.51 + t * (0.28 + (i % 5) * 0.038)) % 9
      const x = Math.sin(a) * r + Math.sin(a + y * 1.5) * 0.65
      leaf.position.set(x, 7.5 - y, Math.cos(a) * r + Math.sin(y + a))
      leaf.rotation.set(a + t * 0.83, a + Math.sin(y * 2), a + t * 0.52)
      leaf.scale.setScalar((0.038 + 0.018 * (i % 4)) * Math.min(1, (9 - y) * 3))
      leaf.updateMatrix()
      batch.setMatrixAt(i, leaf.matrix)
    }
    batch.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={mesh}
      frustumCulled={false}
      args={[undefined, undefined, 58]}
    >
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial
        color="#ef5024"
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </instancedMesh>
  )
}
