'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { breeze } from './reeds'
import { rippleMotion, type Ripples } from './ripples'
import { waterLevel } from '@/lib/projects'

function leafShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.65)
  shape.bezierCurveTo(-0.65, -0.14, -0.34, 0.47, 0.06, 0.96)
  shape.bezierCurveTo(0.37, 0.42, 0.61, -0.19, 0, -0.65)
  return shape
}

const leafVertex = `
  ${breeze}
  ${rippleMotion}
  varying vec2 local;
  varying float sunward;
  uniform float time;
  void main(){
    float i = float(gl_InstanceID);
    float a = i*2.39996;
    float r = 3.+mod(i*7.79,6.);
    float age=mod(i*4.51 + time*(.28+mod(i,5.)*.038),10.5);
    float waterContact=7.5 - (${waterLevel}) - .014;
    float y=min(age,waterContact);
    vec3 center = vec3(sin(a)*r+sin(a+y*1.5)*.65,7.5-y,cos(a)*r+sin(y+a));
    local=position.xy;
    sunward=.5+.5*sin(a+y*2.3);
    float wind=gust(center,time);
    float landed=smoothstep(waterContact-.326,waterContact,y);
    center.xz+=wind*vec2(.54,-.29)*(1.-.93*landed);
    center.xz+=(age-y)*vec2(.23,-.084);
    if (landed>0. && rippleCount>0) {
      vec3 swell=rippleAt(center.xz);
      center.xz-=swell.yz*.061*landed;
      center.y+=max(-.011,swell.x*.053)*landed;
    }
    vec3 angles = a+vec3(time*.83,sin(y*2.),time*.52+wind);
    vec3 c = cos(angles), s = sin(angles);
    vec3 p=position*(.038+.018*mod(i,4.))*(1.-smoothstep(10.,10.5,age));
    vec3 floating=vec3(mat2(cos(a+age),sin(a+age),-sin(a+age),cos(a+age))*p.xy,0.).xzy;
    p.xy = mat2(c.z,s.z,-s.z,c.z)*p.xy;
    p.xz = mat2(c.y,-s.y,s.y,c.y)*p.xz;
    p.yz = mat2(c.x,s.x,-s.x,c.x)*p.yz;
    gl_Position = projectionMatrix*modelViewMatrix*vec4(center+mix(p,floating,landed),1.);
  }
`

export function Leaves({
  reduced,
  ripples,
}: {
  reduced: boolean
  ripples: Ripples
}) {
  const shader = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ time: { value: 0 }, ...ripples.uniforms() }),
    [ripples],
  )
  const shape = useMemo(() => leafShape(), [])
  useFrame((_, dt) => {
    const u = shader.current!.uniforms
    ripples.sync(u)
    if (!reduced) u.time.value += Math.min(0.05, dt)
  })
  return (
    <instancedMesh frustumCulled={false} args={[undefined, undefined, 58]}>
      <shapeGeometry args={[shape, 5]} />
      <shaderMaterial
        ref={shader}
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={leafVertex}
        fragmentShader={`
          varying vec2 local;
          varying float sunward;
          void main(){
            vec3 ochre=mix(vec3(.48,.105,.045),vec3(1.,.68,.25),sunward);
            float vein = abs(local.x-.036*local.y);
            float hue = 1.+.22*local.y+.21*local.x+.19*(1.-smoothstep(.0,.037,vein));
            gl_FragColor=vec4(ochre*hue,1.);
          }`}
      />
    </instancedMesh>
  )
}
