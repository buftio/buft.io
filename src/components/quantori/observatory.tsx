'use client'

import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { slots, occupant, type Dock } from './dock'

const twilight = `
  varying vec2 pane;
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(37.12, 13.71))) * 827.19);
  }
  void main(){
    vec2 p=pane*vec2(48.,18.);
    float height=p.y;
    vec3 sky=mix(vec3(.23,.34,.58),vec3(.055,.055,.19),smoothstep(2.,7.5,height));
    sky=mix(sky,vec3(.94,.53,.46),.72*(1.-smoothstep(.7,4.35,height)));
    vec2 star=fract(p*2.)-.5;
    sky += smoothstep(.96,1.,hash(floor(p*2.))) * exp(-45.*length(star));
    vec2 lunar=p-vec2(27.8,4.7);
    float moon=length(lunar);
    sky += exp(-1.25*moon)*vec3(.58,.44,.32);
    if (moon<.6) {
      float basins = 1.-smoothstep(.105,.13,length(lunar-vec2(.25,-.16)));
      basins += 1.-smoothstep(.05,.065,length(lunar-vec2(.09,-.32)));
      basins += 1.-smoothstep(.06,.075,length(lunar-vec2(-.27,.25)));
      vec3 face=mix(vec3(1.,.86,.63), vec3(1.,.97,.84),smoothstep(-.6,.23,lunar.y-lunar.x*.5));
      sky=mix(sky,face-basins*vec3(.01,.055,.098),1.-smoothstep(.565,.59,moon));
    }
    for(int i=0;i<2;i++){
      vec2 city=p*vec2(i==0 ? 1.65 : .97, 1.);
      float roof=(1.1+2.3*hash(vec2(floor(city.x),float(i))))*(i==0 ? 1. : .73);
      float edge=abs(fract(city.x)-.5);
      roof-=.09*smoothstep(.4,.5,edge);
      if (height<roof) {
        vec2 windows=city*vec2(5.,7.);
        float lit = step(.71,hash(floor(windows)));
        vec2 inset=abs(fract(windows)-.5);
        float light = lit*(1.-smoothstep(.17,.26,max(inset.x,inset.y)));
        vec3 wall=i==0 ? vec3(.35,.31,.52) : vec3(.14,.15,.32);
        wall+=.06*(1.-smoothstep(0.,.075,roof-height));
        wall*=1.-.18*smoothstep(.33,.5,edge);
        sky=wall+light*vec3(.58,.39,.17)*smoothstep(.07,.15,roof-height);
      }
    }
    float beam=abs(fract(p.x/3.)-.5);
    sky*=.4+.6*smoothstep(.012,.017,beam);
    sky+=vec3(.18,.24,.3)*smoothstep(.016,.02,beam)*(1.-smoothstep(.02,.028,beam));
    // Three fingertip marks in the light grazing the observatory glass.
    vec2 printUV=p-vec2(28.07,3.77);
    if (abs(printUV.x)<.41 && abs(printUV.y)<.52) {
      printUV.x+=.17*printUV.y;
      float finger=clamp(floor(printUV.x/.22+.5),-1.,1.);
      printUV-=vec2(finger*.22, .09-.14*abs(finger));
      vec2 q=printUV*vec2(10.,5.8);
      q.y+=.3*sin(q.x*2.3+finger);
      float d=length(q);
      float lines=.48+.52*cos(39.*d+sin(q.x*4.));
      float light=pow(max(0.,dot(normalize(cameraPosition-vec3(p.x-24.,p.y,-11.)),normalize(vec3(-.22,-.14,1.)))),25.);
      sky+=vec3(.87,.83,.67)*light*(.025+.14*lines)*(1.-smoothstep(.5,1.1,d));
    }
    gl_FragColor=vec4(sky,1.);
  }
`

export function Observatory() {
  return (
    <mesh position={[0, 9, -11]}>
      <planeGeometry args={[48, 18]} />
      <shaderMaterial
        vertexShader={`varying vec2 pane;void main(){pane=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={twilight}
      />
    </mesh>
  )
}

export function SocketLights({ dock }: { dock: Dock }) {
  const color = dock.selected !== null ? '#fff2b2' : '#7de7fa'
  return (
    <>
      {slots.map(
        ({ socket }, i) =>
          occupant(dock, i) === -1 && (
            <mesh key={i} position={[socket[0], socket[1], 0.055]}>
              <ringGeometry args={[0.328, 0.342, 48]} />
              <meshBasicMaterial
                transparent
                opacity={dock.selected !== null ? 0.95 : 0.52}
                color={color}
                toneMapped={false}
              />
            </mesh>
          ),
      )}
    </>
  )
}

export function DockFrames() {
  const invalidate = useThree((s) => s.invalidate)
  const canvas = useThree((s) => s.gl.domElement)
  useEffect(() => {
    let pressed = false
    const wake = () => {
      if (!document.hidden) invalidate()
    }
    const start = () => {
      pressed = true
      wake()
    }
    const move = () => {
      if (pressed) wake()
    }
    const end = () => {
      pressed = false
    }
    const timer = window.setInterval(wake, 1000 / 25)
    canvas.addEventListener('pointerdown', start)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    return () => {
      clearInterval(timer)
      canvas.removeEventListener('pointerdown', start)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
    }
  }, [canvas, invalidate])
  return null
}
