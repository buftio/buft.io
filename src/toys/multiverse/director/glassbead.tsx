import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { random } from '@/three/clay/shaded/model'
import { Motes } from './effects'
import type { Cue } from './take'

const vertex = `
varying vec3 v,r;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  r=p.xyz-cameraPosition;
  v=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*p;
}`
const fragment = `
varying vec3 v,r;
uniform float red;
float peak(vec3 a,vec3 b,float n){
  return pow(max(0.,dot(a,normalize(b))),n);
}
float panes(vec3 p){
  vec2 q=vec2(atan(p.x,p.z),p.y);
  float bar=abs(fract(q.x*7.3)-.5);
  return (1.-smoothstep(.36,.42,bar))*smoothstep(.15,.26,q.y)*(1.-smoothstep(.63,.71,q.y));
}
void main(){
  vec3 n=normalize(v);
  vec3 eye=normalize(r);
  vec3 refl=reflect(eye,n);
  float d=max(0.,-dot(n,eye));
  vec3 glass=mix(vec3(.092,.053,.092),vec3(.51,.004,.019),red);
  vec3 inner=refract(eye,n,1./1.506);
  vec3 back=normalize(n-2.*dot(n,inner)*inner);
  vec3 exitRay=refract(inner,-back,1.506);
  vec3 ruby=mix(vec3(.014,.005,.056),vec3(.324,.001,.006),red);
  vec3 sky=vec3(.83,.39,.135)*panes(refl)+vec3(.219,.294,.572)*smoothstep(.0,.6,refl.y);
  vec3 core=mix(vec3(.078,.097,.241),vec3(1.287,.042,.011),red);
  float edge=pow(1.-d,2.31);
  float caustic=peak(exitRay,vec3(.21,.457,-1.),22.);
  float sun=peak(refl,vec3(-.53,.79,.29),47.);
  float glint=peak(refl,vec3(.69,.55,-.41),124.);
  vec3 body=glass*(.17+.79*edge)+ruby*(.59+.41*n.y)+core*caustic;
  body+=core*(.47*exp(-(d-.37)*(d-.37)*144.)+.51*panes(exitRay));
  float swirl=sin(exitRay.y*12.+exitRay.x*2.+2.14*sin(exitRay.z*5.4-1.36));
  float innerLight=smoothstep(.54,1.,swirl)*smoothstep(.78,1.,sin(exitRay.x*7.+exitRay.y*3.2));
  body+=core*innerLight*.74+sky*(.144+edge*.4)+vec3(1.,.81,.49)*(sun*2.63+glint*3.62);
  for(int i=0;i<9;i++){
    float idx=float(i)-4.;
    vec3 p=normalize(vec3(idx*.174,0.19+idx*idx*.009,-1.));
    body+=vec3(2.1,.98,.212)*peak(exitRay,p,2386.);
  }
  body+=vec3(.371,.719,1.285)*peak(refl,vec3(.861,-.21,-.51),15.);
  body+=vec3(1.,.41,.29)*edge*0.568;
  gl_FragColor=vec4(body,1.);
}`
function inclusions() {
  const pts = []
  const rnd = random(791)
  for (let i = 0; i < 64; i++) {
    const angle = rnd() * Math.PI * 2,
      y = rnd() * 2 - 1
    const d = Math.sqrt(1 - y * y)
    pts.push(
      0.1664 * Math.cos(angle) * d,
      0.1664 * y,
      0.1664 * Math.sin(angle) * d,
    )
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  return g
}
export function Marble({ take: t, red }: Cue & { red: boolean }) {
  const dust = useMemo(() => inclusions(), [])
  const sparks = useRef<T.Points>(null)
  useFrame(() => {
    const k = t.id === 'beads' ? 1.318 + (t.s - 0.25) * 0.4 : t.s
    sparks.current!.rotation.set(k * 1.78, -k * 2.13, 0.12 * k)
  })
  return (
    <>
      <mesh castShadow>
        <sphereGeometry args={[0.166, 72, 48]} />
        <shaderMaterial
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={{ red: { value: +red } }}
        />
      </mesh>
      <points ref={sparks} geometry={dust}>
        <pointsMaterial
          size={0.006}
          color={red ? '#ffcc7a' : '#77beff'}
          transparent
          opacity={red ? 0.57 : 0.21}
          depthWrite={false}
          blending={T.AdditiveBlending}
        />
      </points>
      {red && (
        <>
          <pointLight intensity={0.553} color="#ff2643" distance={1.38} />
          <Motes
            take={t}
            spread={[0.199, 0.137, 0.136]}
            flow={[-0.085, 0.066, 0.011]}
            power={2.43}
            speed={0.072}
            density={67}
            size={0.004}
            wind={0.001}
            span={1.14}
            tint="#ffb752"
          />
        </>
      )}
    </>
  )
}
