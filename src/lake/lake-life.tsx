import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { projectAngle, waterLevel } from '@/lib/projects'
import type { Ripples } from './ripples'
import { aboveWords, arrivalAngle, shoreRise } from './camera'
import { frameOrder } from './order'
import { hasBoat, Skiff, Origami } from '../cameos/boat/skiff'

function Crossing({
  reduced,
  paper = false,
}: {
  reduced: boolean
  paper?: boolean
}) {
  const boat = useRef<THREE.Group>(null)
  const hull = useRef<THREE.Group>(null)
  const sheen = useRef<THREE.ShaderMaterial>(null)
  const [point] = useState(() => new THREE.Vector3())
  const clock = useRef(6.6)
  useFrame(({ camera, size }, delta) => {
    const aspect = size.width / size.height
    const phone = aboveWords(size)
    if (!reduced) clock.current += Math.min(delta, 0.05)
    const t = clock.current % 73
    const group = boat.current!
    const slow = paper && !reduced ? Math.exp(-(clock.current - 6.6) * 0.34) : 0
    const x = reduced
      ? phone
        ? 3.04
        : 3.27
      : phone
        ? 0.193 * t + 1.59
        : t * 0.303 + 0.215
    if (paper)
      group.position.set(
        (phone ? -0.27 : 1.13) - slow * (phone ? 1.13 : 1.88),
        0,
        3.08 + 0.14 * slow,
      )
    else group.position.set(x, 0, phone ? -5.11 : -7.6)
    group.updateWorldMatrix(true, false)
    point.setFromMatrixPosition(group.matrixWorld).project(camera)
    const shore = 0.69 + shoreRise(size, 1) - 0.233 / Math.min(1, 2 / aspect)
    group.visible = paper || ((point.y + 1) * 0.5 < shore && point.x < 1.4)
    if (!group.visible) return
    hull.current!.position.y = 0.063 + 0.009 * Math.sin(2.5 * t)
    hull.current!.rotation.z = 0.025 * Math.sin(1.95 * t)
    sheen.current!.uniforms.time.value = t
    sheen.current!.uniforms.moving.value = paper ? slow : Number(!reduced)
  })
  return (
    <group ref={boat}>
      <group ref={hull} scale={[1.3, 1, 1.26]}>
        {paper ? <Origami /> : <Skiff />}
      </group>
      <mesh
        position={[-0.49, 0.005, 0.18]}
        scale={[1.12, 1.17, 1]}
        rotation-x={-Math.PI / 2}
        renderOrder={-1}
      >
        <planeGeometry args={[2.4, 1.85]} />
        <shaderMaterial
          ref={sheen}
          transparent
          depthWrite={false}
          defines={paper ? { PAPER_BOAT: 1 } : {}}
          uniforms={{ time: { value: 0 }, moving: { value: 0 } }}
          vertexShader={`
          varying vec2 p;
          varying vec3 eye;
          void main(){
            p=position.xy;
            vec3 ray=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
            eye=vec3(dot(ray,normalize(modelMatrix[0].xyz)),ray.y,-dot(ray,normalize(modelMatrix[1].xyz)));
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`}
          fragmentShader={`varying vec2 p;
          varying vec3 eye;
          uniform float time;
          uniform float moving;
          void main(){
            vec2 q=vec2(p.x*1.12-.49,.18-p.y*1.17);
            float wake=1.-smoothstep(.008,.063,abs(abs(q.y)-(.13-.29*q.x+.015*sin(q.x*25.+time*3.))));
            float wave=sin(q.y*57.-time*3.+q.x*3.);
            float light=exp(-abs(q.x+.11+.044*wave)*11.-abs(q.y)*3.);
            float trail=moving*wake*smoothstep(-1.63,-.46,q.x)*(1.-smoothstep(-.27,.27,q.x));
            float shade=1.-smoothstep(.28,.57,length(q*vec2(1.,2.)));
            vec3 color=mix(vec3(.16,.035,.048),vec3(1.,.63,.22),min(1.,trail+light*(1.+wave)));
            float alpha=.64*shade+.66*trail+.62*light;
            #ifdef PAPER_BOAT
              float depth=q.y/max(.5,eye.z);
              float h=depth*eye.y;
              float x=q.x-depth*eye.x+.049*wave+.016*sin(q.y*142.-time);
              float band=.62+.31*sin(q.y*69.+time*3.5+x*3.3);
              float edge= max(.0, .69-abs(h-.32)*1.57);
              if(h>.32) edge=max(.0,.36-1.72*(h-.32));
              float hull=(1.-smoothstep(edge-.04,edge+.07,abs(x)))*band;
              float lamp=exp(-22.*abs(x-.309))*(1.+wave);
              float water=smoothstep(.01,.14,q.y)*(1.-smoothstep(.78,1.22,q.y));
              float amount=(hull+lamp)*water*(1.-smoothstep(.35,.53,h));
              color=mix(color,vec3(1.,.61,.25)+vec3(.6,.68,.46)*lamp,min(1.,amount*2.));
              alpha+=.48*amount;
            #endif
            gl_FragColor=vec4(color,alpha);
          }`}
        />
      </mesh>
    </group>
  )
}

const jumpTime = 0.62
const smallLeap = { left: -1.37, z: 3.38, span: 1.03 }
const wideLeap = { left: -2.83, z: 2.76, span: 1.26 }

const fork = new Float32Array([
  0.025, 0, 0, -0.137, 0.101, 0, -0.09, 0, 0.008, 0.025, 0, 0, -0.09, 0, 0.008,
  -0.137, -0.095, 0,
])

function paintKoi(sphere: THREE.SphereGeometry) {
  const points = sphere.getAttribute('position')
  const colors = new Float32Array(points.count * 3)
  const red = new THREE.Color('#ee471e')
  const cream = new THREE.Color('#fff1c7')
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i)
    const patch =
      (x > -0.53 && x < 0.03 && y > 0.48 * Math.sin(5 * x) - 0.05) ||
      (x > 0.34 && x < 0.78 && y > 0.38)
    ;(patch ? red : cream).toArray(colors, i * 3)
  }
  sphere.setAttribute('color', new THREE.BufferAttribute(colors, 3))
}

function Spray({
  elapsed,
  arc,
}: {
  elapsed: React.RefObject<number>
  arc: React.RefObject<typeof smallLeap>
}) {
  const spray =
    useRef<THREE.InstancedMesh<THREE.SphereGeometry, THREE.ShaderMaterial>>(
      null,
    )
  useFrame(() => {
    const mesh = spray.current!
    const t = elapsed.current
    mesh.visible = t >= 0 && t < jumpTime + 0.45
    if (!mesh.visible) return
    const u = mesh.material.uniforms
    u.elapsed.value = t
    const { left, span, z } = arc.current
    u.span.value = span
    mesh.position.set(left, 0, z)
  })
  return (
    <instancedMesh
      ref={spray}
      args={[undefined, undefined, 20]}
      visible={false}
      frustumCulled={false}
    >
      <sphereGeometry args={[1, 5, 4]} />
      <shaderMaterial
        uniforms={{ elapsed: { value: 0 }, span: { value: 0 } }}
        vertexShader={`
        uniform float elapsed, span;
        varying float glint;
        void main(){
          float i=float(gl_InstanceID);
          float landing=step(10.,i);
          float t=elapsed-landing*${jumpTime}-.008*mod(i,4.);
          float a=i*2.39996;
          float lift=1.1+.11*mod(i*7.,10.);
          float h=t*(lift-4.9*t);
          float radius = h > 0. ? .007 + .006*fract(i*.38) : 0.;
          vec3 p=vec3(span*landing+t*(.47*cos(a)+.23*sign(span)),h,t*.56*sin(a));
          glint=.5+.5*cos(a+20.*t);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p+position*radius,1.);
        }`}
        fragmentShader={`varying float glint;
        void main(){gl_FragColor=vec4(mix(vec3(.78,.51,.26),vec3(1.,.94,.8),glint),1.);}`}
      />
    </instancedMesh>
  )
}

export function LakeLife({
  paper,
  reduced,
  ripples,
}: {
  reduced: boolean
  paper: boolean
  ripples: Ripples
}) {
  const [visited] = useState(hasBoat)
  const seen = useRef(ripples.lastTap)
  const bank = useRef<THREE.Group>(null)
  const elapsed = useRef(-5.6)
  const arc = useRef(wideLeap)
  const fish = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Group>(null)
  useFrame(({ size }, dt) => {
    const phone = aboveWords(size)
    const angle = projectAngle(-1) + arrivalAngle(size)
    bank.current!.rotation.y = angle
    if (reduced) return
    const step = Math.min(dt, 0.05)
    if (elapsed.current >= 31.4) elapsed.current = -5.6
    const tap = ripples.lastTap
    if (tap && tap !== seen.current) {
      seen.current = tap
      // A fish startled by the splash breaks toward deeper water. Don't
      // interrupt a jump, or mistake its own landing for a second tap.
      if (elapsed.current < -0.45 || elapsed.current > 2.5) {
        const x = tap.x * Math.cos(angle) - tap.z * Math.sin(angle)
        const z = tap.z * Math.cos(angle) + tap.x * Math.sin(angle)
        const limit = phone ? 1.68 : 3.65
        if (Math.abs(x) < limit + 1 && z > 0.45 && z < 5.9) {
          arc.current = {
            left: THREE.MathUtils.clamp(x, -limit, limit),
            span: (x > 0 ? -1 : 1) * (phone ? 1.1 : 1.44),
            z: THREE.MathUtils.clamp(z, phone ? 3.32 : 2.72, 3.95),
          }
          elapsed.current = -0.33
        }
      }
    }
    if (elapsed.current < -0.45) arc.current = phone ? smallLeap : wideLeap
    const last = elapsed.current
    const t = (elapsed.current += step)
    const u = t / jumpTime
    const trout = fish.current!
    trout.visible = u >= -0.11 && u < 1.13
    if (!trout.visible) return
    const { left, z, span } = arc.current
    const splash = (x: number) =>
      ripples.add(
        x * Math.cos(angle) + z * Math.sin(angle),
        z * Math.cos(angle) - x * Math.sin(angle),
      )
    if (last < 0 && t >= 0) splash(left)
    if (last < jumpTime && t >= jumpTime) splash(left + span)
    const height = 4.9 * jumpTime * jumpTime
    trout.position.set(left + span * u, height * u * (1 - u), z)
    trout.scale.x = Math.sign(span)
    trout.rotation.z =
      Math.sign(span) * Math.atan2(height * (1 - 2 * u), Math.abs(span))
    tail.current!.rotation.y = Math.sin(u * 24) * 0.65
  }, frameOrder.life)
  return (
    <group ref={bank} position-y={waterLevel}>
      {visited && <Crossing reduced={reduced} />}
      {paper && <Crossing reduced={reduced} paper />}
      {!reduced && <Spray elapsed={elapsed} arc={arc} />}
      {!reduced && (
        <group ref={fish} visible={false}>
          <mesh scale={[0.17, 0.068, 0.055]}>
            <sphereGeometry args={[1, 24, 16]} onUpdate={paintKoi} />
            <meshStandardMaterial
              vertexColors
              roughness={0.36}
              metalness={0.18}
            />
          </mesh>
          <mesh position={[0.114, 0.013, 0.044]}>
            <sphereGeometry args={[0.014, 7, 5]} />
            <meshBasicMaterial color="#461812" />
          </mesh>
          <mesh position={[-0.04, 0.038, 0]} rotation-z={0.6} scale-z={0.22}>
            <coneGeometry args={[0.05, 0.084, 4]} />
            <meshLambertMaterial color="#d45822" />
          </mesh>
          <group ref={tail} position-x={-0.129}>
            <mesh>
              <bufferGeometry>
                <bufferAttribute
                  attach="attributes-position"
                  args={[fork, 3]}
                />
              </bufferGeometry>
              <meshBasicMaterial color="#ff8446" side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  )
}
