import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { courseIn, type Channel } from './channel'
import { painted, light } from '../../three/clay/painted'
import { Practicals } from '../../three/props/practicals'

function fairway() {
  const strips = new THREE.PlaneGeometry(1, 1, 72, 1)
  const { position, uv } = strips.attributes
  const point = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const up = new THREE.Vector3(0, 1, 0)
  const sample = (p: number, offset: number) => {
    courseIn.getPointAt(p, point)
    courseIn.getTangentAt(p, normal).cross(up)
    return point.addScaledVector(normal, offset)
  }
  for (let i = 0; i < position.count; i++) {
    const { x, z } = sample(uv.getX(i), uv.getY(i) * 2 - 1)
    position.setXYZ(i, x, -0.323, z)
  }

  const buoys = painted()
  for (const p of [0.37, 0.57, 0.77]) {
    for (const side of [-1, 1]) {
      const { x, z } = sample(p, side * 0.755)
      buoys.drum(x, -0.299, z, 0.084, 0.113, 0.114, '#344462', 10)
      buoys.drum(
        x,
        -0.219,
        z,
        0.053,
        0.082,
        0.069,
        side === 1 ? '#bd5839' : '#2f998e',
        10,
      )
      buoys.drum(x, -0.17, z, 0.043, 0.049, 0.042, '#27334b', 10)
      buoys.oval(
        x,
        -0.121,
        z,
        0.081,
        0.091,
        0.081,
        light('#a2eaef', {
          color: '#4dffe6',
          radius: 0.412,
          strength: 1.15,
          bias: 0.124,
        }),
      )
    }
  }
  const { attributes, index } = strips
  return {
    strips: { attributes, index },
    mooring: buoys.finish(),
    lights: buoys.lights,
  }
}

const vertexShader = `
 varying vec2 route;
 varying vec2 ocean;
 void main(){
  route=vec2(uv.x,uv.y*2.-1.);
  ocean=position.xz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`
const fragmentShader = `
 varying vec2 route;
 varying vec2 ocean;
 uniform float age;
 uniform float time;
 uniform float progress;
 void main(){
  float along=route.x;
  float swell=sin(ocean.x*9.7+ocean.y*23.-time*1.46);
  float chop=sin(ocean.x*18.-ocean.y*47.+swell+time*1.94);
  float sparkle=smoothstep(-.4,1.45,chop+.5*swell);
  float side=abs(route.y+.016*swell+.018*chop);
  float reveal=smoothstep(.06,.43,age-.78*(1.-along));
  float tracing=reveal*(1.-.84*smoothstep(4.6,8.06,age));
  float lane=1.-smoothstep(.003,.044+.025*sparkle,abs(side-.727));
  float rays=exp(-9.*abs(side-.725));
  float gleam=smoothstep(.12,.96,cos(along*43.-min(6.,age)*5.));
  float ink=tracing*(lane*(.37+.59*gleam)+rays*(.25+.36*sparkle));
  float aft=progress-along;
  float foam=smoothstep(-.1,.06,aft)*(1.-smoothstep(.07,.4,aft))*sin(progress*3.14159);
  foam*=1.-smoothstep(.04,.16,abs(side-.40-aft*.85));
  float ends=smoothstep(.012,.09,along)*(1.-smoothstep(.802,.95,along));
  gl_FragColor=vec4(vec3(.13 + .46*gleam,1.,.877)*ink+vec3(.83,1.,1.)*foam*(.49+.65*sparkle),1.)*ends;
 }
`

export function Fairway({ channel }: { channel: Channel }) {
  const { strips, mooring, lights } = useMemo(() => fairway(), [])
  const lane =
    useRef<THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>>(null)
  const lamps = useRef<THREE.Group>(null)
  const uniforms = useMemo(
    () => ({ age: { value: 0 }, time: { value: 0 }, progress: { value: 0 } }),
    [],
  )
  useFrame(() => {
    const trail = lane.current!
    const u = trail.material.uniforms
    trail.visible = channel.age > 0
    u.age.value = channel.age
    u.time.value = channel.time
    u.progress.value = channel.progress
    lamps.current!.visible = channel.age > 0.58
  })
  return (
    <>
      <mesh name="fairway-buoys">
        <bufferGeometry {...mooring} />
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <group ref={lamps}>
        <Practicals lights={lights} />
      </group>
      <mesh ref={lane} name="fairway-wake" renderOrder={2}>
        <bufferGeometry {...strips} />
        <shaderMaterial
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          forceSinglePass
          premultipliedAlpha
          blending={THREE.AdditiveBlending}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>
    </>
  )
}
