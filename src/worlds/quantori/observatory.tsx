'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import { useMemory } from '../../components/paths/memory'
import { sunrise, type Game } from './defense'
import type { ShaderMaterial } from 'three'

const twilight = `
  varying vec2 pane;
  uniform float seconds;
  uniform float dawn;
  uniform float delivered;
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(37.12, 13.71))) * 827.19);
  }
  void main(){
    vec2 p=pane*vec2(48.,18.);
    float height=p.y;
    vec3 sky=mix(vec3(.23,.34,.58),vec3(.055,.055,.19),smoothstep(2.,7.5,height));
    sky=mix(sky,vec3(.94,.53,.46),.72*(1.-smoothstep(.7,4.35,height)));
    float wind=p.x-.09*seconds;
    float cloud=p.y-.1*sin(wind*2.7)-.24*sin(wind*.83);
    vec2 haze=vec2(1.-smoothstep(.0,.44,abs(cloud-3.9)),1.-smoothstep(.01,.25,abs(cloud-4.27)));
    sky+=vec3(.21,.18,.2)*dot(haze,vec2(.68,.31))*(.6+.4*sin(1.6*wind));
    vec2 star=fract(p*2.)-.5;
    sky += smoothstep(.96,1.,hash(floor(p*2.))) * exp(-45.*length(star));
    vec2 lunar=p-vec2(27.8,4.7);
    float moon=length(lunar);
    sky += exp(-1.15*moon)*vec3(.66,.51,.32);
    sky += exp(-6.4*abs(moon-.56))*vec3(.38,.29,.15);
    if (moon<.6) {
      float basins = 1.-smoothstep(.105,.13,length(lunar-vec2(.25,-.16)));
      basins += 1.-smoothstep(.05,.065,length(lunar-vec2(.09,-.32)));
      basins += 1.-smoothstep(.06,.075,length(lunar-vec2(-.27,.25)));
      vec3 face=mix(vec3(1.,.86,.63), vec3(1.,.97,.84),smoothstep(-.6,.23,lunar.y-lunar.x*.5));
      sky=mix(sky,face-basins*vec3(.01,.055,.098),1.-smoothstep(.565,.59,moon));
    }
    if(dawn>0.){
      vec2 solar=p-vec2(29.14,1.67+1.93*dawn);
      float d=length(solar);
      vec3 morning=mix(vec3(1.,.57,.36),vec3(.54,.69,.88),smoothstep(2.3,6.3,height));
      morning+=vec3(.37,.31,.15)*exp(-d*.67)+vec3(.14,.11,.085)*haze.x;
      morning+=vec3(.64,.52,.42)*(1.-smoothstep(.56,.6,d));
      sky=mix(sky,morning,dawn);
    }
    for(int i=0;i<2;i++){
      vec2 city=p*vec2(i==0 ? 1.65 : .97, 1.);
      float roof=(1.1+2.3*hash(vec2(floor(city.x),float(i))))*(i==0 ? 1. : .73);
      float edge=abs(fract(city.x)-.5);
      float spire=step(2.4,roof);
      roof+=spire*(.16*step(edge,.32)+.08*step(edge,.15));
      roof-=.09*smoothstep(.4,.5,edge);
      if (spire>.5 && edge<.19 && height>roof) {
        float beacon=length(vec2(edge,height-roof-.43));
        if(edge<.012 && height<roof+.44) sky*=.42;
        float lamp=.28+.72*smoothstep(-.53,.8,sin(2.42*seconds+floor(city.x)*1.23));
        sky+=exp(-22.*beacon)*lamp*vec3(1.,.22,.12);
      }
      if (height<roof) {
        vec2 windows=city*vec2(5.,7.);
        float w=hash(floor(windows));
        float lit = step(.67,w);
        if (w>.63 && w<.71) {
          float shift=sin((.25+w*.15)*seconds+w*376.);
          lit=smoothstep(-.1,.1,shift+12.*(w-.67));
        }
        vec2 inset=abs(fract(windows)-.5);
        float light = lit*(1.-smoothstep(.19,.28,max(inset.x*1.3,inset.y)));
        light+=smoothstep(.8,1.,w)*exp(-11.*dot(inset,inset));
        vec3 wall=i==0 ? vec3(.35,.31,.52) : vec3(.14,.15,.32);
        wall+=.06*(1.-smoothstep(0.,.075,roof-height));
        wall*=1.-.18*smoothstep(.33,.5,edge);
        wall-=.023*step(.89,inset.y*2.);
        vec3 warmth=mix(vec3(.26,.66,.88),vec3(.93,.55,.24),smoothstep(.67,.82,w));
        wall+=dawn*vec3(.31,.16,.08);
        sky=wall+(1.-.8*dawn)*light*warmth*smoothstep(.07,.15,roof-height)*(.3+height*.23);
        sky+=vec3(.22,.14,.15)*(1.-smoothstep(.15,2.34,height));
      }
    }
    // The harbor light is below the moon, across the water from the lab.
    vec2 light=p-vec2(27.94,2.76);
    if (abs(light.x)<4.7 && light.y<1.25) {
      float x=abs(light.x), h=light.y;
      float r=.206-h*.046;
      float shade=smoothstep(-r*.6,r,light.x);
      vec3 ink=vec3(.15,.13,.247);
      if (h<-.22 && x<r) {
        float stripe=step(.44,fract(-h*1.18-.15));
        sky=mix(vec3(1.,.87,.69),vec3(.85,.27,.23),stripe)*(1.-.55*shade);
        sky=mix(sky,ink,.23);
        sky+=.08*vec3(1.,.86,.6)*exp(-31.*abs(light.x+r*.85));
        if(abs(light.x+.07)<.042&&abs(abs(h+1.25)-.448)<.078) sky=ink;
        if(abs(light.x+.07)<.025&&abs(abs(h+1.25)-.428)<.04) sky=vec3(1.,.77,.46);
      }
      if((abs(h+.19)<.034 && x<.321)||(abs(h+.06)<.014 && x<.29) ||
         (abs(h+.121)<.066 && abs(fract(light.x*11.+.5)-.5)<.126 && x<.29)||
         (abs(h+.041)<.19&& x<.196) || (x<.018 && abs(h-.3)<.152))sky=ink;
      if (h>.117 && h<.159+sqrt(max(0.,.048-x*x))*.75 && x<.26)
        sky=mix(vec3(.84,.277,.19),vec3(.27,.095,.22),shade);
      if(abs(h)<.117&&x<.15) sky=vec3(1.,.905,.57);
      if(h<-.109&&h>-.152&&x<.21)sky=vec3(.49,.31,.32);
      float sweep=-cos(seconds*.68+.27);
      float reach=abs(sweep)*4.5;
      float falloff=1.-smoothstep(.0,reach+.03,x);
      float ray=1.-smoothstep(.018,.107,abs(h-x*.13)-x*.094);
      float on=mix(.53,1.,delivered)*(1.-.85*dawn);
      sky+=on*vec3(1.,.76,.31)*(.99*exp(-3.1*length(light))+.74*step(0.,sweep*light.x)*falloff*ray);
    }
    float glass=fract(p.x*.4+height*.2);
    sky+=vec3(.29,.46,.66)*.095*smoothstep(.68,.98,glass)*smoothstep(.2,4.8,height);
    if(height<.23) sky=height>.18 ? vec3(.42,.44,.58) : vec3(.09,.135,.24);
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

export function Observatory({
  reduced,
  game,
}: {
  reduced: boolean
  game: RefObject<Game>
}) {
  const delivered = useMemory('beacon')
  const sky = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      seconds: { value: 0 },
      dawn: { value: 0 },
      delivered: { value: Number(delivered) },
    }),
    [delivered],
  )
  useFrame((_, delta) => {
    if (sky.current) sky.current.uniforms.dawn.value = sunrise(game.current)
    if (sky.current && !reduced)
      sky.current.uniforms.seconds.value += Math.min(delta, 0.08)
  })
  return (
    <mesh name="night-sky" position={[0, 9, -11]}>
      <planeGeometry args={[48, 18]} />
      <shaderMaterial
        ref={sky}
        uniforms={uniforms}
        vertexShader={`varying vec2 pane;void main(){pane=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={twilight}
      />
    </mesh>
  )
}
