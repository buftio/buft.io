'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { LakeSky } from './sunset'
import { projects, projectPosition, waterLevel } from '@/lib/projects'
import {
  projectLightUniform,
  bloomsUniform,
  lanternUniform,
  poseUniform,
} from './lotus/state'

const ambient = 420
const sparks = 164

export function Embers({
  reduced,
  sky,
  blooms,
  projectLight,
}: {
  reduced: boolean
  sky: LakeSky
  blooms: { value: Float32Array }
  projectLight: { value: Float32Array }
}) {
  const ref = useRef<THREE.ShaderMaterial>(null)
  const material = useMemo(
    () => ({
      uniforms: {
        uTime: { value: 0 },
        arrival: sky.arrival,
        dawn: sky.dawn,
        blooms,
        projectLight,
        moving: { value: false },
        pixels: { value: 1 },
      },
    }),
    [sky, blooms, projectLight],
  )
  const positions = useMemo(() => {
    const values = new Float32Array((ambient + projects.length * sparks) * 3)
    for (let i = 0; i < ambient; i++) {
      const s = Math.sin(i * 127.1 + 311.7) * 43758.5453
      const r = (s - Math.floor(s)) * 8
      const a = i * 2.39996
      values.set([Math.cos(a) * r, (i * 0.137) % 10, Math.sin(a) * r], i * 3)
    }
    projects.forEach((_, i) => {
      const start = projectPosition(i)
      for (let j = 0; j < sparks; j++)
        values.set(start, (ambient + i * sparks + j) * 3)
    })
    return values
  }, [])
  useFrame(({ size, viewport }, delta) => {
    if (!ref.current) return
    const u = ref.current.uniforms
    u.moving.value = !reduced
    u.pixels.value = (size.height * viewport.dpr) / 900
    if (!reduced) u.uTime.value += Math.min(delta, 0.05)
  })
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        ref={ref}
        args={[material]}
        vertexShader={`
        ${projectLightUniform}
        ${bloomsUniform}
        uniform float dawn;
        uniform float pixels;
        uniform bool moving;
        varying vec3 tint;
        uniform float arrival;
        uniform float uTime;
        varying float vLife;
        varying float blur;
        void main(){
        tint=vec3(1.,.63,.22);
        if(gl_VertexID>=${ambient}){
          int id=gl_VertexID-${ambient};
          int flower=id/${sparks};
          vec4 lamp=projectLight[flower];
          float raised=blooms[flower].z;
          float strength=smoothstep(.25,.76,raised)*smoothstep(.94,1.,dawn);
          if(!moving || strength==0.){
            gl_Position=vec4(2.,2.,2.,1.);
            gl_PointSize=1.;
            return;
          }
          // Thin filaments lift off the flower and meet at the traveler's chest.
          float i=float(id%${sparks});
          float seed=fract(i*.618034);
          float t=fract(i/${sparks}.+uTime*.31);
          float arch=4.*t*(1.-t);
          vec3 path=mix(position+vec3(0.,.54,0.),vec3(.52,1.615,-.07),t);
          path.xz+=position.xz*.19*arch;
          vec2 side=normalize(vec2(position.z,-position.x));
          float angle=7.4*t-uTime*1.5+step(.7,seed)*3.14159;
          float width=.105+.53*pow(seed,7.);
          float oblique=smoothstep(.04,.51,-dot(side,normalize(cameraPosition.xz)));
          path.xz+=side*arch*(1.24-.92*oblique+width*cos(angle));
          path.y+=arch*(.65+width*sin(angle))+.12*sin(t*12.+uTime)*arch;
          vec4 mv=modelViewMatrix*vec4(path,1.);
          float crest=fract(t-uTime*.47);
          float head=1.-smoothstep(.0,.25,abs(crest-.5));
          vLife=strength*smoothstep(0.,.68,arch)*(.53+.7*head)*(.51+.61*seed+.31*lamp.a);
          tint=mix(lamp.rgb,vec3(1.,.58,.13),t*t);
          blur=.0;
          gl_PointSize=clamp((95.+94.*seed+92.*head)*pixels/-mv.z,2.,40.);
          gl_Position=projectionMatrix*mv;
          return;
        }
        vec3 p=position; p.y=mod(p.y+uTime*0.35,10.0)-2.0;
        p.x+=sin(p.y*0.7+position.z)*0.45;
        vLife=1.0-smoothstep(2.0,8.0,p.y);
        if(arrival<.6 && gl_VertexID<285){
          float i=float(gl_VertexID);
          float seed=fract(position.x*8.29);
          float t=clamp((arrival-.08-.16*seed)*2.8,0.,1.);
          float a=i*2.39996;
          p=vec3(.15,${waterLevel},-1.91);
          p.xz+=vec2(cos(a),sin(a))*(1.64+t*(1.22+seed));
          p.y+=4.*t*(1.-t)*(.15+1.15*fract(position.z*9.81));
          vLife=5.*t*(1.-t);
        } else if(gl_VertexID<285) vLife*=smoothstep(.60,.81,arrival);
        vec4 mv=modelViewMatrix*vec4(p,1.0);
        blur=1.-smoothstep(4.0,11.0,-mv.z);
        float phase=position.y*17.0+1.4*uTime+position.x;
        vLife*=.62+.38*sin(phase);
        gl_PointSize=clamp(112.0/-mv.z,3.0,32.0)*(1.+.4*blur);
        gl_Position=projectionMatrix*mv;
      }`}
        fragmentShader={`varying vec3 tint; varying float vLife; varying float blur; void main(){
        float d=length(gl_PointCoord-.5);
        float halo=1.-smoothstep(.0,.5,d);
        float core=1.-smoothstep(.025,.095+.19*blur,d);
        vec3 spark=tint*(core*(1.-.81*blur)+vec3(.46,.22,.082)*halo*halo);
        gl_FragColor=vec4(spark,vLife);
      }`}
      />
    </points>
  )
}

export function FireLights() {
  return (
    <>
      <pointLight
        position={[0, -0.3, 2]}
        color="#ff6b22"
        intensity={12}
        distance={12}
        decay={2}
      />
      <pointLight
        position={[-2, 0, -1]}
        color="#ff2408"
        intensity={7}
        distance={9}
        decay={2}
      />
    </>
  )
}

const flameVertex = `
  varying float hidden;
  varying float clearance;
  ${lanternUniform}
  varying vec3 wickColor;
  ${bloomsUniform}
  ${poseUniform}
  varying vec2 p;
  varying float seed;
  void main(){
    wickColor=lantern[gl_InstanceID];
    vec4 bloom = blooms[gl_InstanceID];
    hidden = smoothstep(.12,.61,bloom.z);
    seed = float(gl_InstanceID) * 7.23;
    p = position.xy * 3.8 + vec2(0., .6);
    vec4 wick = instanceMatrix[3];
    wick.y += floatPose[gl_InstanceID].y;
    vec4 center = modelViewMatrix * wick;
    float size = bloom.x * (.75+.36*bloom.y);
    center.xy += p * size;
    clearance = p.y * size * viewMatrix[1][1] + floatPose[gl_InstanceID].y;
    gl_Position = projectionMatrix * center;
  }
`

const flameFragment = `
  varying float hidden;
  varying float clearance;
  varying vec3 wickColor;
  varying vec2 p;
  varying float seed;
  uniform float time;
  void main(){
    float t = time * 2.8 + seed;
    float warmth = .98 + .045*sin(t) + .026*sin(t*2.1);
    vec2 q = p-vec2(0.,.46);
    float glow = max(0., 1. - length(q)/1.74);
    if (glow <= 0.) discard;
    float aboveWater = smoothstep(0.,.16,clearance);
    vec3 light = mix(vec3(1.,.35,.046),wickColor,hidden*.74)*glow*glow*warmth*aboveWater;
    if (abs(p.x) > .55 || p.y < .06 || p.y > 1.45) {
      gl_FragColor = vec4(light,1.);
      return;
    }
    float h = clamp((p.y-.12)/(1.23*warmth),0.,1.);
    float sway = sin(5.*h-t) + .5*sin(10.*h-t*1.73);
    float x = p.x - .11*h*sway;
    float width = .32*(1.-h)*(.95+.13*sin(8.*h-t*2.));
    float fire = (1.-smoothstep(width*.6, width+.046,abs(x))) *
      smoothstep(.06,.42,p.y)*(1.-smoothstep(.87,1.,h));
    float core = 1.-smoothstep(.015,.24,length(vec2(x,(p.y-.49)*.72)));
    vec3 tint = mix(vec3(1.,.58,.12),vec3(1.,.20,.016),h);
    light += (tint*fire + vec3(1.,.87,.48)*core)*(1.-hidden)*aboveWater;
    gl_FragColor = vec4(light,1.);
  }
`

export function FlameMaterial({
  reduced,
  motion,
  blooms,
  lantern,
}: {
  lantern: { value: Float32Array }
  blooms: { value: Float32Array }
  reduced: boolean
  motion: { value: Float32Array }
}) {
  const ref = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ time: { value: 0 }, floatPose: motion, blooms, lantern }),
    [motion, blooms, lantern],
  )
  useFrame((_, delta) => {
    if (ref.current && !reduced)
      ref.current.uniforms.time.value += Math.min(delta, 0.05)
  })
  return (
    <shaderMaterial
      ref={ref}
      transparent
      depthWrite={false}
      blending={THREE.AdditiveBlending}
      uniforms={uniforms}
      vertexShader={flameVertex}
      fragmentShader={flameFragment}
    />
  )
}
