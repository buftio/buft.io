import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { type Model, ivory, random } from '@/three/clay/shaded/model'
import { Halo, SetPiece, type StageProps, up } from '../craft'

function ticket(m: Model) {
  const wine = '#7d2434'
  m.box('#ff752f', [0, 0, 0], [0.9, 0.035, 0.46], undefined, 1.6)
  for (const side of [-1, 1]) {
    m.box(wine, [0, 0.023, side * 0.18], [0.81, 0.009, 0.027])
    m.box(ivory, [0, 0.023, side * 0.148], [0.79, 0.009, 0.011])
    m.box(wine, [side * 0.4, 0.023, 0], [0.015, 0.009, 0.364])
  }
  for (let i = -4; i <= 4; i++)
    m.box(ivory, [0.206, 0.024, i * 0.047], [0.016, 0.009, 0.027])
  for (const x of [-0.117, 0.043])
    m.ring(wine, [x, 0.028, -0.04], 0.056, up, true)
  m.ring(wine, [-0.117, 0.028, 0.033], 0.056, up, true)
  m.oval('#ff8437', [-0.117, 0.039, 0], [0.043, 0.01, 0.082])
  m.rod(wine, [0.099, 0.03, -0.04], [0.036, 0.03, 0.104], 0.014)
  for (const x of [0.301, 0.316]) {
    m.ring(ivory, [x, 0.027, 0], 0.055, up)
    m.drum('#14213a', [x, 0.032, 0], 0.052, 0.011)
  }
  for (let i = 0; i < 5; i++)
    m.box(
      wine,
      [-0.34 + i * 0.024, 0.024, 0],
      [0.012, 0.01, 0.13 + 0.08 * (i % 2)],
    )
}

const water = `
  varying vec2 p;
  uniform float t, wash, read;
  float grit(vec2 v){
    vec3 h=fract(v.xyx*vec3(.1031,.103,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  void main(){
    vec2 q=p*vec2(.88,1.26);
    float a=atan(q.y,q.x);
    float d=length(q)+.022*sin(a*9.+t*.64)+.04*sin(a*5.)+.011*cos(a*21.);
    float pool=1.-smoothstep(.806,.838,d);
    float mist=grit(floor(p*153.));
    float blue=.13+.06*sin(p.x*29.+sin(p.y*11.+t)*2.)+.09*mist;
    float wave=d-mod(t*.33,.94);
    float wake=exp(-abs(wave)*92.)+.57*exp(-abs(wave+.04)*130.);
    float foam=exp(-abs(d-.804)*68.)*(.32+.48*mist);
    vec3 ice=vec3(.16,.77,1.51);
    vec3 c=vec3(.01,.05,.15)+ice*(blue+foam+.34*wake+.24*exp(-abs(d-wash*1.1)*41.));
    float alpha=pool*.94;
    for(int i=0;i<7;i++){
      float j=float(i), s=mod(j,2.)*2.-1.;
      vec2 foot=vec2(p.x-.14*s-.077*sin(j),.83+.478*j-p.y);
      if(dot(foot,foot)>.75)continue;
      float stepTime=t-.27*(6.-j);
      float age=mod(stepTime,5.);
      float pulse=(1.-read)*exp(-age*2.85);
      float strike=smoothstep(-.06,.12,stepTime);
      foot.x+=s*.16*foot.y;
      float toe=length((foot-vec2(0.,.081))*vec2(1.,.64))-.094;
      float heel=length(max(abs(foot-vec2(-s*.012,-.132))-vec2(.038,.021),vec2(0.)))-.029;
      float arch=length((foot-vec2(s*.015,0.))*vec2(1.,.61))-.053;
      float sole=min(min(toe,heel),arch)+.008*(mist-.5);
      float rim=1.-smoothstep(.004,.022,abs(sole));
      float tread=1.-smoothstep(.08,.19,abs(fract((foot.y-abs(foot.x)*.62)*21.)-.5));
      float ripple=exp(-abs(length(foot)-.106-age*.66)*92.);
      float inner=1.-smoothstep(-.015,.006,sole);
      float glow=exp(-12.*abs(sole));
      float light=strike*(1.-.38*read);
      float k=light*min(1.,inner+rim+glow*.72+ripple*pulse);
      vec3 dye=ice*(.15+(.72+1.3*pulse)*rim+.14*glow+.19*tread*inner+.73*ripple*pulse+.18*mist);
      c=mix(c,dye,k);
      alpha=max(alpha,k);
    }
    gl_FragColor=vec4(c,alpha);
  }
`

export function WetTicket({ run, read }: StageProps & { read: boolean }) {
  const paper = useRef<T.Group>(null)
  const ripple = useRef<T.ShaderMaterial>(null)
  const salt = useRef<T.Points<T.BufferGeometry, T.PointsMaterial>>(null)
  const grains = useMemo(() => {
    const rnd = random(411)
    return Float32Array.from({ length: 270 }, (_, i) =>
      i % 3 === 0
        ? (rnd() - 0.5) * 0.54
        : i % 3 === 1
          ? 0.052 + rnd() * 0.015
          : (rnd() - 0.5) * 0.29,
    )
  }, [])
  const start = useRef(run.t)
  const lifted = useRef(read ? -10 : Infinity)
  useFrame(() => {
    const reduced = run.view.settings.reduced
    if (read && lifted.current === Infinity) {
      lifted.current = run.t
      run.music.rustle(1850, 0.22, 0.74, 0.06)
    }
    const t = reduced ? 2.75 : run.t - start.current
    const wash = read
      ? reduced
        ? 1
        : Math.min(1, (run.t - lifted.current) * 0.81)
      : 0
    const u = ripple.current!.uniforms
    u.t.value = t
    u.wash.value = wash
    u.read.value = Number(read)
    const card = paper.current!
    card.position.set(
      0.11 + 0.045 * Math.sin(t * 1.25),
      0.048 + 0.007 * Math.cos(t * 2.21),
      -0.097 + 0.033 * Math.cos(t * 1.34),
    )
    card.rotation.set(
      0.013 * Math.cos(t * 2.4),
      -1.68 + 0.061 * Math.sin(t),
      0.019 * Math.sin(t * 1.72),
    )
    const dust = salt.current!
    dust.visible = wash < 1
    dust.scale.set(1 + 2 * wash, 1, 1 + 3 * wash)
    dust.position.y = 0.25 * Math.sin(wash * Math.PI)
    dust.material.opacity = 1 - wash
  })
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, 1.53]}>
        <planeGeometry args={[2.6, 5.1]} />
        <shaderMaterial
          ref={ripple}
          transparent
          depthWrite={false}
          uniforms={{ t: { value: 0 }, wash: { value: 0 }, read: { value: 0 } }}
          vertexShader="varying vec2 p;void main(){p=vec2(position.x,1.53-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader={water}
        />
      </mesh>
      <group ref={paper}>
        <SetPiece build={ticket} />
        {!read && (
          <Halo
            at={[-0.42, 0.09, -0.17]}
            color="#7fdfff"
            size={0.61}
            strength={0.67}
          />
        )}
        <points ref={salt}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[grains, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={0.019}
            color="#fff9c7"
            transparent
            depthWrite={false}
          />
        </points>
      </group>
    </>
  )
}
