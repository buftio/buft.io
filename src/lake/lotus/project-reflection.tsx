import { useEffect, useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { projectPosition, projects } from '@/lib/projects'
import type { LakeSky } from '../sunset'
import { rippleMotion, type Ripples } from '../ripples'
import { waterMotion, windMap } from '../water'

const vertex = `
  varying vec2 p;
  varying vec2 surface;
  void main(){
    p=uv;
    vec4 world=modelMatrix*vec4(position,1.);
    surface=world.xz;
    gl_Position=projectionMatrix*viewMatrix*world;
  }
`

const fragment = `
  ${rippleMotion}
  ${waterMotion}
  varying vec2 p;
  varying vec2 surface;
  uniform float time;
  uniform float amount;
  uniform float moon;
  uniform sampler2D view;
  uniform vec2 cell;
  void main(){
    vec2 uv=vec2(p.x,1.-p.y);
    vec2 u=uv-.5;
    float vignette=1.-smoothstep(.25,.475,length(u*vec2(.98,.95)));
    if(vignette<.01)discard;
    float wave=waveAt(surface,time);
    vec2 wind=windAt(surface,time);
    vec3 waves=rippleCount>0?rippleAt(surface):vec3(0.);
    vec2 tilt=(viewMatrix*vec4(waves.y,0.,waves.z,0.)).xz;
    uv+=vec2(.018,.046)*wind+.009*wave+.11*tilt;
    uv=clamp(uv,.01,.99);
    vec3 scene=texture2D(view,(uv+cell)/vec2(3.,${Math.ceil(projects.length / 3)}.)).rgb;
    float light=smoothstep(.49,.96,max(scene.r,max(scene.g,scene.b)));
    float shimmer=clamp(.77+.21*wind.y+.08*wave,.36,1.);
    float alpha=amount*vignette*(.76+.27*light)*shimmer;
    scene=mix(scene*vec3(1.21,1.02,.92),scene*vec3(.99,1.,1.16),moon);
    gl_FragColor=vec4(scene,alpha);
  }
`

// The far edge sits at the lotus. Ripples from taps on the lake also
// displace the inverted view of the next scene.
export function ProjectReflection({
  active,
  reduced,
  ripples,
  sky,
}: {
  active: number
  reduced: boolean
  ripples: Ripples
  sky: LakeSky
}) {
  const glass =
    useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>>(null)
  const invalidate = useThree((s) => s.invalidate)
  const get = useThree((s) => s.get)
  useEffect(() => {
    const { gl, camera, scene } = get()
    if (glass.current && gl.extensions.has('KHR_parallel_shader_compile'))
      gl.compile(glass.current, camera, scene)
  }, [get])
  const image = useRef<THREE.Texture | null>(null)
  const show = active >= 0
  useEffect(() => {
    if (!show || image.current) return
    const texture = (image.current = new THREE.Texture())
    texture.flipY = false
    new THREE.ImageBitmapLoader()
      .setOptions({
        imageOrientation: 'flipY',
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
      })
      .load('/reflections.webp', (bitmap) => {
        texture.image = bitmap
        texture.needsUpdate = true
        invalidate()
      })
  }, [show, invalidate])
  useEffect(
    () => () => {
      image.current?.dispose()
      image.current = null
    },
    [],
  )
  const uniforms = useMemo(
    () => ({
      time: sky.time,
      moon: sky.moon,
      ...ripples.uniforms(),
      amount: { value: 0 },
      cell: { value: new THREE.Vector2() },
      view: { value: null },
      windMap: { value: windMap },
    }),
    [sky, ripples],
  )
  const position = useMemo(
    () => projects.map((_, index) => projectPosition(index)),
    [],
  )
  const reflecting = useRef(-1)
  useFrame(({ camera, size }, delta) => {
    const patch = glass.current
    if (!patch) return
    const u = patch.material.uniforms
    if (!show || !image.current?.image) {
      reflecting.current = -1
      patch.visible = false
      return
    }
    if (reflecting.current !== active) {
      u.view.value = image.current
      u.cell.value.set(
        active % 3,
        Math.ceil(projects.length / 3) - 1 - Math.floor(active / 3),
      )
      u.amount.value = 0
      reflecting.current = active
    }
    u.amount.value = reduced
      ? 1
      : Math.min(1, u.amount.value + Math.min(0.05, delta) * 1.9)
    if (u.amount.value < 1) invalidate()
    u.time.value = sky.time.value
    u.moon.value = sky.moon.value
    ripples.sync(u)
    const [x, y, z] = position[active]
    const yaw = Math.atan2(camera.position.x - x, camera.position.z - z)
    const aspect = size.width / size.height
    const length = aspect < 0.95 ? 2.58 : 1.39
    patch.rotation.set(-Math.PI / 2, yaw, 0, 'YXZ')
    patch.scale.set(2.2, length, 1)
    patch.position.set(
      x + Math.sin(yaw) * length * 0.5,
      y + 0.002,
      z + Math.cos(yaw) * length * 0.5,
    )
    patch.visible = true
  })
  return (
    <mesh ref={glass} renderOrder={-1}>
      <planeGeometry />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </mesh>
  )
}
