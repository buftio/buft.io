import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

import type { LakeSky } from './sunset'

// Pairs of paper lanterns and their broken reflections, beyond the flowers.
// The vertex shader places both silhouettes relative to the painted shore.
const vertex = `
  uniform float moon;
  uniform float time;
  uniform float dawn;
  uniform vec4 crop;
  uniform float shore;
  varying vec2 paper;
  varying vec2 light;
  varying float reflected;
  varying float distanceToShore;
  void main(){
    float i = floor(float(gl_InstanceID)*.5);
    reflected = mod(float(gl_InstanceID),2.);
    float seed=fract(sin(47.3*i+54.)*2163.);
    float cycle=fract(i*.618 + .36 + time*.014*(.82+.36*seed));
    float x=(mod(i,2.)-.5)*(.29+.8*seed*seed)+.031*sin(cycle*4.+i);
    float rise=.036+.34*cycle*cycle+.021*sin(i*2.91);
    float h=.004+.013*fract(i*.381+.3);
    float horizon=.456;
    rise*=smoothstep(.12,.58,dawn);
    h*=smoothstep(.04,.28,dawn);
    float alpha=smoothstep(.0,.1,cycle)*(1.-smoothstep(.74,1.,cycle));
    light=vec2(alpha*smoothstep(.27,.92,moon)*(.92+.08*sin(time*2.5+i)),i);
    vec2 center=vec2(.6574+.5*x, horizon+rise);
    vec2 size=vec2(.5,1.)*h*6.;
    if (reflected>.5){
      center.y=horizon-rise*.78;
      size*=vec2(.94,3.);
    }
    vec2 scene = center+position.xy*size;
    distanceToShore=horizon-scene.y;
    scene.y+=min(shore,scene.y*.36/.64);
    vec2 screen=(scene-crop.zw)/crop.xy;
    gl_Position=vec4(screen*2.-1.,1.,1.);
    paper=position.xy*6.;
  } `

const fragment = `
  varying vec2 paper;
  varying vec2 light;
  varying float reflected;
  varying float distanceToShore;
  uniform float time;
  void main() {
    vec2 p=paper;
    if(reflected>.5){
      float w=sin(p.y*26.+time*3.2+light.y)+sin(p.y*52.-time*1.5);
      p.x+=w*.37;
      float glow=exp(-abs(p.x)*2.1)*(1.-smoothstep(.0,2.9,abs(p.y)));
      gl_FragColor=vec4(1.,.43,.085,light.x*glow*(.31+.15*w)*smoothstep(.0,.012,distanceToShore));
      return;
    }
    float r=length(p);
    float halo=pow(max(0.,1.-r/3.),3.);
    p.x+=.11*p.y*sin(time*.8+light.y);
    float width=.3+.056*cos(p.y*5.);
    float silk=1.-smoothstep(.0,.08,max(abs(p.x)-width,abs(p.y)-.5));
    float seam=.85+.15*cos(34.*p.y);
    vec3 gold=vec3(1.,.37,.043)*seam+vec3(1.,.73,.36)*(1.-smoothstep(.02,.5,r));
    vec3 color=gold*silk+vec3(.92,.18,.015)*halo;
    gl_FragColor=vec4(color,light.x);
  }`

export function Lanterns({ frame }: { frame: LakeSky }) {
  const mesh =
    useRef<THREE.InstancedMesh<THREE.PlaneGeometry, THREE.ShaderMaterial>>(null)
  useFrame(() => {
    const lanterns = mesh.current!
    lanterns.visible = frame.moon.value > 0.27
    if (!lanterns.visible) return
    const u = lanterns.material.uniforms
    u.dawn.value = frame.dawn.value
    u.time.value = frame.time.value
    u.moon.value = frame.moon.value
    u.shore.value = frame.shore.value
    u.crop.value.copy(frame.crop.value)
  })
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, 50]}
      frustumCulled={false}
      renderOrder={-18}
    >
      <planeGeometry />
      <shaderMaterial
        uniforms={frame}
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </instancedMesh>
  )
}
