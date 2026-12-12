'use client'

import { useFrame, useLoader } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { waterLevel } from '@/lib/projects'

const skyVertex = `
  varying vec2 coord;
  varying vec3 sightline;
  uniform mat4 unproject;
  void main() {
    coord = uv;
    gl_Position = vec4(position.xy,1.,1.);
    sightline = (unproject * gl_Position).xyz;
  }`

const waterMotion = `
  float waveAt(vec2 p, float time) {
    return sin(dot(p,vec2(6.,-12.)) + time*1.5 + sin(p.x*4.))
         + .5*sin(dot(p,vec2(14.,7.)) - time);
  }
`

const landscape = `
  ${waterMotion}
  varying vec2 coord;
  varying vec3 sightline;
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
    uv.y -= phone * min(.114, uv.y * .25);
    float lake = smoothstep(.0,.15,.457-uv.y);
    float shine = 0.;
    if (lake > 0. && sightline.y < 0.) {
      vec2 p = cameraPosition.xz + sightline.xz * ((${waterLevel} - cameraPosition.y) / sightline.y);
      float wave = waveAt(p,time);
      uv += lake * vec2(.0019*wave,.0012*sin(p.y*8. + time + wave));
      float age = time - drop.z;
      if(age < 2.) {
        float d = distance(p,drop.xy) - 1.74*age;
        float crest = smoothstep(-.96,-.06,d)*(1.-smoothstep(0.,.19,d));
        float ring = crest * smoothstep(0.,.12,age) * (1.-smoothstep(.12,2.,age));
        float phase = d * 18. + .34*wave;
        shine = ring * (.28+.44*cos(phase));
        uv.y += .006*lake*ring*sin(phase);
      }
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
  const shader = useRef<THREE.ShaderMaterial>(null)
  const initial = useMemo(
    () => ({
      painting: { value: painting },
      offset: { value: new THREE.Vector2() },
      unproject: { value: new THREE.Matrix4() },
      aspect: { value: 1 },
      moon: { value: 0 },
      phone: { value: 0 },
      time: { value: 0 },
      drop: { value: new THREE.Vector3(0, 0, -4) },
    }),
    [painting],
  )
  useFrame(({ size, pointer, camera, clock }, dt) => {
    const uniforms = shader.current!.uniforms
    camera.updateMatrixWorld()
    uniforms.unproject.value
      .extractRotation(camera.matrixWorld)
      .multiply(camera.projectionMatrixInverse)
    uniforms.moon.value = reduced
      ? Number(night)
      : THREE.MathUtils.damp(uniforms.moon.value, Number(night), 3.6, dt)
    uniforms.aspect.value = size.width / size.height
    uniforms.phone.value = Number(
      (size.width < 700 || size.width / size.height <= 0.94) &&
        size.height > 500,
    )
    if (!reduced) uniforms.time.value = clock.elapsedTime
    const v = uniforms.offset.value
    v.x = THREE.MathUtils.damp(
      v.x,
      reduced ? 0 : pointer.x * 0.018 + (camera.position.x + 6.5) * 0.004,
      3,
      dt,
    )
  })
  return (
    <>
      <mesh frustumCulled={false} renderOrder={-20}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          depthTest={false}
          depthWrite={false}
          ref={shader}
          uniforms={initial}
          vertexShader={skyVertex}
          fragmentShader={landscape}
        />
      </mesh>
      <mesh
        rotation-x={-Math.PI / 2}
        position-y={waterLevel}
        renderOrder={-10}
        onClick={({ point, delta }) => {
          const u = shader.current?.uniforms
          if (reduced || !u || delta > 6) return
          u.drop.value.set(point.x, point.z, u.time.value)
        }}
      >
        <planeGeometry args={[64, 64]} />
        <meshBasicMaterial colorWrite={false} />
      </mesh>
    </>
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
  useFrame(({ clock }) => {
    if (!reduced && ref.current)
      ref.current.uniforms.time.value = clock.elapsedTime
  })
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position-y={stone ? waterLevel : 0}
      scale={stone ? 7 : 4.8}
      renderOrder={-2}
    >
      <planeGeometry />
      <shaderMaterial
        ref={ref}
        transparent
        polygonOffset
        polygonOffsetFactor={-1}
        polygonOffsetUnits={-1}
        depthWrite={false}
        uniforms={{ time: { value: 0 }, stone: { value: stone } }}
        vertexShader={`
        varying vec2 coord;
        varying vec2 surface;
        void main(){
          coord = uv-.5;
          vec4 world = modelMatrix*vec4(position,1.);
          surface = world.xz;
          gl_Position = projectionMatrix*viewMatrix*world;
        }`}
        fragmentShader={`
        ${waterMotion}
        varying vec2 coord;
        varying vec2 surface;
        uniform float time;
        uniform bool stone;
        void main(){
          float r=length(coord);
          float wave = waveAt(surface,time);
          float d = r+.007*wave;
          vec2 direction = normalize(cameraPosition.xz - surface);
          float facing = abs(dot(direction,vec2(coord.x,-coord.y)))/max(r,.001);
          float light = 1.-smoothstep(.08,.48,d);
          float phase = (d-time*.018)*78.;
          float ripple = (stone ? .36 : .62) * pow(.5+.5*sin(phase),15.) * smoothstep(.12,.28,d);
          ripple *= smoothstep(.1,.77,facing) * (.72 + .21*wave);
          float glow = stone ? 0. : .78*(1.-smoothstep(.01,.22,r));
          vec3 tint = mix(vec3(.062,.018,.044),vec3(1.,.32,.064),glow);
          gl_FragColor=vec4(mix(tint,vec3(1.,.67,.34),ripple),light*(.94+ripple*.3));
        }`}
      />
    </mesh>
  )
}

function leafShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.65)
  shape.bezierCurveTo(-0.65, -0.14, -0.34, 0.47, 0.06, 0.96)
  shape.bezierCurveTo(0.37, 0.42, 0.61, -0.19, 0, -0.65)
  return shape
}

export function Leaves({ reduced }: { reduced: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const clock = useRef(0)
  const leaf = useMemo(() => new THREE.Object3D(), [])
  const shape = useMemo(() => leafShape(), [])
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
        color="#ed9942"
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </instancedMesh>
  )
}
