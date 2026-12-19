import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { LakeSky } from './sunset'

// Each stalk has its own depth and bend. Its seed head shares the same
// centreline so the two can't part when the wind changes.
function grass() {
  const plants: number[] = []
  let seed = 47
  const sample = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  for (const side of [-1, 1]) {
    for (let i = 0; i < 100; i++) {
      const x = sample() ** 1.9
      const plume = i % 7 === 0
      const height =
        (0.105 + 0.265 * (1 - x) ** 2) *
        (0.26 + 0.6 * sample() + (plume ? 0.31 : 0))
      const lean = (sample() - 0.31) * 0.234
      const z = 0.33 + sample() * 0.67
      const width = plume ? 0.011 : 0.002 + sample() * 0.009
      plants.push(
        side,
        x * 0.32 - 0.05,
        height,
        lean,
        z,
        width,
        sample() * 100,
        Number(plume),
      )
    }
  }
  return new Float32Array(plants)
}

const vertex = `
  attribute vec4 stem;
  attribute vec4 shape;
  varying vec4 detail;
  varying vec2 coord;
  uniform float time;
  uniform float dawn;
  uniform float aspect;
  uniform float phone;
  void main() {
    float y=uv.y;
    float depth=shape.x;
    float h=stem.z*smoothstep(.28,.64,dawn+.08*sin(shape.z));
    float a=shape.z;
    float wind=.031*sin(time*1.2+a*.04)+.013*sin(time*1.8+a);
    float lean=stem.w+wind;
    float turn=dot(cameraPosition.xz,vec2(.007,.002));
    float x=stem.y+(turn*stem.x*.52+.01)*depth+lean*y*y;
    float radius=shape.y;
    float height=h*y-.047-.071*(1.-depth);
    float width=radius*(1.+abs(lean)*2.);
    float edge=x+(uv.x-.5)*width*2.6;
    vec2 p=vec2(edge/aspect,height)*mix(1.,.5,phone);
    detail=vec4(depth,a,shape.w,stem.x);
    coord=uv;
    gl_Position=vec4((1.-p.x*2.)*stem.x,p.y*2.-1.,0.,1.);
  }
`

const fragment = `
  varying vec4 detail;
  varying vec2 coord;
  uniform float moon;
  void main(){
    float depth=detail.x;
    float a=detail.y;
    float y=coord.y;
    float x=(coord.x-.5)*2.;
    float plume=detail.z*step(.685,y);
    float s=clamp((y-.685)/.315,0.,1.);
    float fibre=sin(94.*s-7.*abs(x)+a)*sin(35.*s+a);
    float head=pow(max(0.,sin(3.14159*s)),.65)*(.65+.21*fibre);
    float blade=mix(.61*pow(1.-y,.66),.074,detail.z);
    float radius=max(blade,head*plume);
    float softness=.046+.34*depth*depth*depth;
    float alpha=1.-smoothstep(radius-softness,radius+softness,abs(x));
    if (alpha < .015) discard;
    float rim=smoothstep(radius-softness-.12,radius+.05,x);
    float bright=pow(y,2.)*(1.-.74*depth);
    vec3 straw=mix(vec3(1.,.48,.13),vec3(.32,.49,.86),moon);
    vec3 stalk=vec3(.069,.033,.083);
    vec3 light=straw*bright*(.15+rim*1.24+plume*(.23+.18*fibre));
    gl_FragColor=vec4(stalk+light, alpha * (.92-.13*depth));
  }
`

export function Verge({ sky }: { sky: LakeSky }) {
  const data = useMemo(() => grass(), [])
  const uniforms = useMemo(
    () => ({ ...sky, aspect: { value: 1 }, phone: { value: 0 } }),
    [sky],
  )
  const ref = useRef<THREE.ShaderMaterial>(null)
  const attrs = useMemo(() => {
    const buffer = new THREE.InstancedInterleavedBuffer(data, 8)
    return {
      stem: new THREE.InterleavedBufferAttribute(buffer, 4, 0),
      shape: new THREE.InterleavedBufferAttribute(buffer, 4, 4),
    }
  }, [data])
  useFrame(({ size, camera }) => {
    const u = ref.current!.uniforms
    u.dawn.value = sky.dawn.value
    u.time.value = sky.time.value
    u.moon.value = sky.moon.value
    u.aspect.value = (size.width / size.height) * camera.zoom
    u.phone.value = Number(size.width < 700 || size.width <= size.height * 0.94)
  })
  return (
    <instancedMesh
      args={[undefined, undefined, data.length / 8]}
      renderOrder={8}
      frustumCulled={false}
    >
      <planeGeometry
        args={[1, 1, 1, 13]}
        attributes-stem={attrs.stem}
        attributes-shape={attrs.shape}
      />
      <shaderMaterial
        ref={ref}
        index0AttributeName="uv"
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        side={THREE.DoubleSide}
        forceSinglePass
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </instancedMesh>
  )
}
