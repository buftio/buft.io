import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  Color,
  CustomBlending,
  OneFactor,
  OneMinusSrcAlphaFactor,
  Vector2,
  Vector4,
  type Mesh,
  type PlaneGeometry,
  type ShaderMaterial,
} from 'three'
import { projects } from '@/lib/projects'
import { useTravel } from '../../components/world-travel'
import { lakeClear, lakeZoom, prepareInLake } from './launch'

const vertexShader = `
  varying vec2 point;
  uniform vec2 stretch;
  void main(){
    point=position.xy*stretch;
    gl_Position=vec4(position.xy,0.,1.);
  }`

const fragmentShader = `
  varying vec2 point;
  uniform float progress;
  uniform float beacon;
  uniform vec4 aperture;
  uniform vec3 wick;
  void main(){
    vec2 p=(point-aperture.xy)*aperture.zw;
    float r=length(p);
    float edge=progress-.11*min(r,2.);
    float open=smoothstep(.125,.348,edge);
    float pulse=smoothstep(.0,.23,progress)*(1.-smoothstep(.24,.43,progress));
    float spark=4.*open*(1.-open);
    vec3 glow=wick*(.156*pulse+.37*spark)*exp(-1.41*r*r);
    if(beacon>.5){
      vec2 offset=point-aperture.xy;
      float axis=offset.y-(progress*3.75-.71)*offset.x;
      float ray=1.-smoothstep(.0,.045+.211*abs(offset.x),abs(axis));
      glow+=vec3(.95,.63,.173)*ray*pulse*exp(-.76*abs(offset.x));
    }
    gl_FragColor=vec4(glow,open);
  }`

const apertures: Record<string, [number, number, number, number]> = {
  quantori: [0, 0.084, 1, 1],
  yandex: [0, 0.16, 0.74, 1.22],
  akts: [0, 0, 1.37, 0.83],
  marketdata: [0, 0.37, 0.55, 1.67],
  epam: [-0.17, -0.21, 1, 1],
  kontur: [0, 0, 1.36, 0.91],
  lumiprobe: [0, 0.35, 1, 1.6],
}
const sunset = new Color('#ffb65e')
const windows = projects.map(({ id, color }) => ({
  aperture: new Vector4(...(apertures[id] ?? [0, 0, 1, 1])),
  wick: new Color(color).lerp(sunset, 0.5).convertLinearToSRGB(),
  beacon: Number(id === 'marketdata'),
}))

export function LakeLight({ reduced }: { reduced: boolean }) {
  const travel = useTravel()
  const mask = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null)
  const preparation = useRef<'cold' | 'compiled' | 'ready'>('cold')
  const uniforms = useMemo(
    () => ({
      progress: { value: 0 },
      stretch: { value: new Vector2() },
      aperture: { value: new Vector4() },
      wick: { value: new Color() },
      beacon: { value: 0 },
    }),
    [],
  )
  const get = useThree((state) => state.get)
  useEffect(() => {
    if (reduced || preparation.current !== 'cold') return
    const { gl, camera, scene, invalidate } = get()
    let cancel = prepareInLake(48, compile)
    async function compile() {
      if (!mask.current) return
      if (travel.current.bloom) {
        cancel = prepareInLake(180, compile)
        return
      }
      try {
        await gl.compileAsync(mask.current, camera, scene)
      } catch {
        return
      }
      if (!mask.current) return
      preparation.current = 'compiled'
      invalidate()
    }
    return () => cancel()
  }, [get, reduced, travel])
  useFrame(({ camera, size }) => {
    const bloom = travel.current.bloom
    const t = bloom?.open ?? 0
    const warm = !reduced && !bloom && preparation.current === 'compiled'
    if (warm) preparation.current = 'ready'
    const ready = preparation.current === 'ready'
    camera.layers.set(ready && t > lakeClear ? 1 : 0)
    const mesh = mask.current!
    mesh.visible = warm || (ready && t > 0 && t <= lakeClear)
    if (!mesh.visible) return
    const light = windows[travel.current.lotus]
    const u = mesh.material.uniforms
    u.progress.value = t
    u.aperture.value.copy(light.aperture)
    u.wick.value.copy(light.wick)
    u.beacon.value = light.beacon
    u.stretch.value
      .set(size.width, size.height)
      .multiplyScalar(lakeZoom / Math.min(size.width, size.height))
    if (bloom?.beacon) {
      u.aperture.value.x = bloom.beacon.x * u.stretch.value.x
      u.aperture.value.y = bloom.beacon.y * u.stretch.value.y
    }
  })
  return (
    <mesh
      ref={mask}
      frustumCulled={false}
      renderOrder={100}
      visible={false}
      onAfterRender={(gl) => gl.clearDepth()}
    >
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        blending={CustomBlending}
        blendSrc={OneFactor}
        blendDst={OneMinusSrcAlphaFactor}
        blendSrcAlpha={OneMinusSrcAlphaFactor}
        blendDstAlpha={OneMinusSrcAlphaFactor}
        depthWrite={false}
        depthTest={false}
        uniforms={uniforms}
      />
    </mesh>
  )
}
