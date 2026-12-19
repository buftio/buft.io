import { useLayoutEffect, useRef } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import type { Mesh, PlaneGeometry, ShaderMaterial, Texture } from 'three'

const vertex = /* glsl */ `
  varying vec2 coord;
  void main() {
    coord=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
// Slip the light and the nap of the grass between the turf and the chalk.
export function Grass({ yarn }: { yarn: Texture }) {
  return (
    <mesh
      name="woven-turf"
      position={[0, 135 - 221.5, -1.436]}
      renderOrder={-1}
      raycast={() => {}}
    >
      <planeGeometry args={[60, 61]} />
      <shaderMaterial
        vertexShader={vertex}
        uniforms={{ weave: { value: yarn } }}
        fragmentShader={`
          varying vec2 coord;
          uniform sampler2D weave;
          float fiber(vec2 cell){
            vec3 p=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
            p+=dot(p,p.yzx+33.33);
            return fract((p.x+p.y)*p.z);
          }
          void main(){
            vec2 p=(coord-.5)*vec2(60.,61.);
            vec2 uv=abs(p);
            vec2 turf=p*vec2(7.6,5.73);
            float blade=fiber(floor(turf+vec2(turf.y*.24,0.)))-.5;
            float fine=1.-.68*smoothstep(.52,1.51,fwidth(turf.x));
            float grain=.74*blade*fine;
            vec2 d=vec2(p.x<0.?42.:44.25,32.15)-uv;
            float shaft=abs(dot(d,vec2(.519,-.855)));
            float beam=exp(-shaft*shaft*.0089);
            float fall=1.-smoothstep(13.,50.,length(d));
            float light=fall*(.13+beam*.23)+.069*exp(-dot(p,p)*.0028);
            light+=max(0.,grain)*.24;
            float wall=min(29.2-uv.x,29.7-uv.y);
            float edge=(1.-smoothstep(0.,5.2,wall))*.28;
            float shade=.06+edge+.16*smoothstep(13.,29.,uv.y)*(1.-beam)-min(0.,grain)*.41;
            vec3 tint=mix(vec3(.32,.84,.61),vec3(.93,.96,.52),fall*beam);
            vec3 rgb=mix(vec3(.018,.095,.17),tint,light/(shade+light));
            vec3 thread=texture2D(weave,coord).rgb;
            float pile=dot(thread,vec3(.34,.52,.14));
            float braid=1.-smoothstep(6.5,7.6,wall);
            vec3 mow=mix(vec3(.025,.31,.27),vec3(.59,.81,.48),pile);
            mow=mix(mow,sqrt(thread)*.92,.2+.61*braid);
            float cover=.57+.32*braid;
            float spill=min(.78,shade+light);
            float opacity=cover+(1.-cover)*spill;
            gl_FragColor=vec4(mix(mow,rgb,spill/opacity),opacity);
          }`}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

const fragment = /* glsl */ `
  varying vec2 coord;
  uniform float uOn;
  uniform float uEnd;
  uniform float uFlash;
  void main(){
    vec2 p=(coord-.5)*vec2(100.,82.);
    float x=p.x<0. ? p.x+42. : 44.25-p.x;
    vec2 d=vec2(x,32.15-abs(p.y));
    float along=dot(d,vec2(.855,.519));
    float span=dot(d,vec2(.519,-.855));
    float cone=1.-smoothstep(.22,1.,abs(span)/(4.2+max(0.,along)*.32));
    float ray=cone*smoothstep(0.,4.,along)*(1.-smoothstep(6.,45.,along));
    vec2 h=d*vec2(.82,1.2);
    float glow=exp(-dot(h,h)*.011);
    float core=exp(-dot(h,h)*.058);
    float edge=smoothstep(0.,4.,50.-abs(p.x))*smoothstep(0.,5.,41.-abs(p.y));
    float flash=uFlash*step(1.,p.y*uEnd);
    float amount=(ray*.165+glow*.48+core*.24)*uOn+flash*(.32*ray+.48*glow);
    amount*=1.-.47*(1.-smoothstep(-18.,0.,p.x))*(1.-smoothstep(-28.,-8.,p.y));
    gl_FragColor=vec4(mix(vec3(1.,.65,.24),vec3(1.,.94,.66),core+.34*ray),edge*amount);
  }
`

type Props = { on: boolean; reduced: boolean; end: number; flash: number }

export function Floodlights({ on, reduced, end, flash }: Props) {
  const ref = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null)
  const warm = useRef(0)
  const redraw = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    if (!on) warm.current = 0
    if (on && reduced) warm.current = 1
    redraw()
  }, [on, reduced, redraw])
  useFrame((_, dt) => {
    const shader = ref.current?.material
    if (!shader) return
    if (on && warm.current < 1) {
      warm.current = Math.min(1, warm.current + Math.min(dt, 0.05) * 2.1)
      redraw()
    }
    shader.uniforms.uOn.value = warm.current
    shader.uniforms.uEnd.value = end
    shader.uniforms.uFlash.value = reduced ? 0 : flash
  })
  return (
    <mesh ref={ref} position={[0, 135 - 221.5, 9]} renderOrder={4}>
      <planeGeometry args={[100, 82]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
        uniforms={{
          uOn: { value: 0 },
          uEnd: { value: 0 },
          uFlash: { value: 0 },
        }}
      />
    </mesh>
  )
}
