import { useMemo, type RefObject } from 'react'
import type { ShaderMaterial } from 'three'

const lid = `
    float upper=.29-.46*x*x+.015*sin(x*4.+1.)-.035*x+breath;
    float lower=-.233+.316*x*x-.035*x+.009*sin(x*8.);
    upper=mix(upper,lower-.015,shut);
    float rim=min(upper-p.y,p.y-lower);
`

const ocular = `
varying vec2 uv0;
uniform float t, zoom, shut, many, dark, aspect, fireCount;
float n(vec2 p) {
 vec3 k=fract(vec3(p.xyx)*.1031);
 k+=dot(k,k.yzx+33.33);
 return fract((k.x+k.y)*k.z);
}
float noise2(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(n(i),n(i+vec2(1.,0.)),f.x),mix(n(i+vec2(0.,1.)),n(i+1.),f.x),f.y);
}
vec3 spark(vec2 f,float phase) {
 float y=f.y+.063;
 float w=(.193-y)*.265;
 float beat=sin(7.*t+phase)+.55*sin(t*11.-phase);
 float dx=f.x+.017*sin(y*32.+phase-t*5.6)+.009*sin(y*54.+phase+t*6.)+beat*.15*y;
 y+=beat*y*.2;
 float tongue=smoothstep(-.025,.048,y)*(1.-smoothstep(.12,.206,y))*(1.-smoothstep(.25*w,max(w+.005,.006),abs(dx)));
 float d=length(f*vec2(1.3,.92));
 return vec3(1.,.395,.042)*exp(-d*18.)*.94+vec3(1.,.59,.11)*tongue*2.58+vec3(1.,.92,.58)*pow(max(.0,tongue),2.)*1.65;
}
void main(){
 vec2 p=uv0*vec2(aspect,1.)*zoom+vec2(-.01,-.028);
 float breath=.005*sin(t*.96);
 float x=p.x;
 ${lid}
 vec2 gaze=vec2(-.018+.007*sin(1.43*t)+.004*smoothstep(.65,.71,t),.013-.009*cos(t));
 vec2 iris=(p-gaze)*vec2(.983,1.);
 float radius=length(iris);
 float a=atan(iris.y,iris.x)+3.14159;
 float r=radius+.012*noise2(vec2(a*19.,radius*6.))+.002*sin(a*139.);
 float fleck=noise2(vec2(a*73.,r*14.))+.61*noise2(vec2(a*183.+sin(r*56.)*.44,r*24.))+.22*noise2(vec2(a*352.,r*53.));
 float channel=max(0.,fleck-.39);
 float grain=noise2(p*1188.);
 float band=smoothstep(.114,.164,r)*(1.-smoothstep(.226,.284,r));
 vec3 fiber=mix(vec3(.048,.017,.016),vec3(.79,.238,.05),channel*.67);
 fiber+=vec3(1.,.496,.106)*(.09+.53*pow(channel,2.8))*(.5+.5*cos(r*53.-1.62));
 fiber*=.5+grain*.75;
 fiber+=vec3(1.,.33,.05)*(.32+.76*fleck)*exp(-abs(r-.164)*83.);
 fiber+=vec3(.04,.135,.24)*smoothstep(.18,.275,r)*fleck;
 float pupil=.112+.003*cos(t*5.)+.013*many;
 vec3 color=mix(vec3(.003,.002,.006),vec3(.021,.012,.018)+fiber*band,smoothstep(pupil,pupil+.009,radius));
 float white=noise2(p*vec2(62.,135.))*.11;
 vec3 sclera=mix(vec3(.046,.021,.038),vec3(.75,.42,.235),(.67-.6*x+white)*exp(-abs(x)*.84));
 sclera+=vec3(.05,.15,.26)*max(0.,.31+x);
 sclera*=1.-.91*exp(-abs(abs(x)-.71)*8.);
 sclera*=1.-.13*pow(noise2(vec2(39.*x,p.y*157.+1.3*sin(x*41.))),4.);
 color=mix(color,sclera,smoothstep(.294,.31,r));
 color*=smoothstep(.0,.163,rim)*(.6+.58*smoothstep(.0,.13,upper-p.y));
 vec2 lens=iris*(1.+radius*radius*3.5);
 if(many<.5){
   color+=spark(lens+vec2(.026,.014),1.8);
   color+=vec3(.96,.63,.37)*exp(-80.*length((lens+vec2(.118,-.067))*vec2(.64,2.)));
 }else{
   for(int i=0;i<9;i++){
     if(float(i)>=fireCount)break;
     float id=float(i)-(fireCount-1.)*.5;
     vec2 center=vec2(id*.056,.018-.003*id*id+.025*cos(2.1*id));
     vec2 fire=(lens-center)*5.63;
     color+=spark(fire,float(i)*3.);
     color+=vec3(1.,.43,.06)*exp(-length((fire+vec2(.0,.119))*vec2(1.,2.))*11.)*.65;
   }
 }
 float glint=abs(radius-.244+.032*sin(a*3.));
 color+=vec3(.14,.57,.98)*exp(-glint*176.)*smoothstep(.067,.29,iris.x);
 color+=vec3(.032,.067,.141)*pow(max(0.,sin(p.x*12.-.18)*sin(p.y*14.+.45)),2.)*(1.-smoothstep(.24,.37,radius));
 float pores=noise2(p*vec2(180.,313.));
 float folds=noise2(p*vec2(15.,66.));
 float pattern=.5+.4*(pores-.5)+.3*folds+.15*grain;
 vec3 skin=mix(vec3(.17,.043,.018),vec3(.027,.044,.083),smoothstep(-.35,.6,x))*pattern;
 float cut=upper-p.y;
 skin*=.46+.64*exp(-4.*abs(rim));
 skin*=1.-.86*exp(-96.*abs(cut+.091+.029*sin(2.9*x)));
 skin*=1.-.6*exp(-118.*abs(p.y-lower+.066+.012*sin(8.*x+1.)));
 skin+=vec3(.25,.088,.034)*exp(-abs(rim+.034)*86.)*(.64-.58*x)*pattern;
 skin+=vec3(.32,.167,.043)*exp(-abs(rim+.015)*131.);
 skin*=1.-.95*exp(-abs(rim+.006)*232.);
 vec3 face=mix(skin,color,smoothstep(.0,.004,rim));
 face+=vec3(.99,.41,.077)*exp(-abs(rim-.005)*405.)*step(p.y,lower+.02)*noise2(vec2(x*143.,2.));
 float line=upper-p.y;
 float lashes=noise2(vec2((x+.29*line*(1.-x))*214.,1.4));
 face*=1.-.8*(1.-smoothstep(.006,.035,abs(line+.007)))*smoothstep(.25,.86,lashes);
 float hood=abs(p.x*.92)+abs(p.y-.067*x)*1.57;
 face*=1.-smoothstep(.36,.87,hood+.05*(folds-.5));
 #ifdef LIVE_EYE
   vec2 center=p*vec2(.57,1.);
   float vignette=max(.03,1.-dot(center,center)*1.023);
   vec3 glow=vec3(1.,.5,.18)*.135*exp(-length(iris+vec2(.027,.012))*12.);
   vec3 c=(face+glow*smoothstep(.0,.105,rim))*vec3(1.04,.975,.995)*.91*vignette;
   c=c*(2.25*c+.17)/(c*(2.21*c+.87)+.17);
   c=pow(max(c,vec3(.000002)),vec3(.477));
   face=c*(1.081-.08*c)-.02+vec3(.004,.009,.023)*(1.-c);
 #endif
 gl_FragColor=vec4(face*(1.-dark),1.);
}`

function iris() {
  return {
    t: { value: 0.6 },
    zoom: { value: 0.4924 },
    shut: { value: 0 },
    dark: { value: 0 },
    aspect: { value: 16 / 9 },
    many: { value: 0 },
    fireCount: { value: 9 },
  }
}

export function Iris({
  shader,
  live = false,
}: {
  shader: RefObject<ShaderMaterial | null>
  live?: boolean
}) {
  const uniforms = useMemo(() => iris(), [])
  return (
    <mesh frustumCulled={false} renderOrder={999}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={shader}
        defines={live ? { LIVE_EYE: 1 } : undefined}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        vertexShader={`varying vec2 uv0;void main(){uv0=position.xy;gl_Position=vec4(uv0,0.,1.);}`}
        fragmentShader={ocular}
      />
    </mesh>
  )
}
