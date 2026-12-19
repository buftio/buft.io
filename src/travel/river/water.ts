import {
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Texture,
} from 'three'
import type { ProjectId } from '../../lib/projects'
import type { Tide } from './island'

const weather: Record<ProjectId, [warmth: number, plum: number]> = {
  glite: [0.89, 0],
  akts: [1, 0],
  sperasoft: [0.69, 0.12],
  kontur: [0.36, 0.36],
  marketdata: [0.1, 0.05],
  yandex: [0.76, 0.02],
  quantori: [0, 0],
  lumiprobe: [0.55, 0.16],
  epam: [0.21, 0.81],
}

const atmosphere = `
  varying vec2 uv0, screen;
  uniform vec3 windowBox;
  uniform sampler2D reflection;
  uniform vec2 size;
  uniform vec2 barge;
  uniform vec2 weather;
  uniform float time;
  uniform float bank;
  uniform float beacon;
  const float edge=.579;
  float hash(vec2 p){
    vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  float noise(vec2 p){
    vec2 cell=floor(p),f=fract(p);
    f*=f*(3.-2.*f);
    return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),
      mix(hash(cell+vec2(0.,1.)),hash(cell+1.),f.x),f.y);
  }
  float ridge(float x) {
    float a=noise(vec2(x*.625,7.))-.5;
    return a+.36*noise(vec2(x*2.1,.28))+.12*noise(vec2(x*8.,.28))
           +.041*noise(vec2(x*20.,.71));
  }
  float bell(float x){return exp(-x*x);}
  vec3 sky(vec2 p,vec3 top,vec3 dusk,vec3 shine){
    float d=weather.x;
    vec2 disk=p-vec2(.082,.19);
    float halo=dot(disk,disk);
    float radius=.081+d*.019;
    vec3 c=mix(dusk,top,smoothstep(.04,.457,p.y));
    c+=vec3(1.,.48,.25)*d*.517*bell((p.y-.117)*9.5);
    c+=shine*(.22*exp(-14.*halo)+.432*exp(-103.*halo));
    vec2 grid=p*54.;
    float star=hash(floor(grid));
    vec2 g=fract(grid)-.19-.61*vec2(fract(564.*star),fract(344.*star));
    if(star>.935)c+=shine*(1.-d)*(.84+.16*sin(731.*star+1.5*time))*exp(-dot(g,g)*117.);
    float pool=dot(disk,disk)/(radius*radius);
    float seas=noise(disk*38.)*.5+.5*noise(disk*11.);
    c=mix(c,shine*(.867+.25*seas)+.186-.046*pool,1.-smoothstep(.968,1.044,pool));
    vec2 cloud=vec2(p.x*1.64-.014*time,p.y*25.);
    float silk=smoothstep(.49,.9,.62*noise(cloud)+.29*noise(cloud*1.822)+.18*noise(cloud*4.9));
    c=mix(c,dusk+.082+.228*shine*exp(-5.*halo),silk*.455*bell(6.*(p.y-.197)));
    vec3 end=mix(vec3(.148,.133,.276),vec3(.236,.124,.214),d);
    float u=p.x;
    for(int i=0;i<3;i++){
      float f=float(i);
      float x=(u*3.15+f*24.37)*(1.+f*.355);
      float h=(.32+.663*min(1.,abs(u*.969)))*(.154-.037*f+(.242-.029*f)*ridge(x));
      vec3 col=mix(dusk,end,.49+.216*f)+vec3(.155,.059,.036)*bell((u-.079)*1.58);
      c=mix(c,col,1.-smoothstep(h-.002,h+.002,p.y));
    }
    if(beacon>0.){
      vec2 delta=p*size.y-vec2(-2.214,1.302);
      float slope=.18+.158*sin(.803*time);
      float ray=bell((delta.y-delta.x*slope)/(.026+.079*abs(delta.x)));
      c+=ray*shine*.155*exp(-abs(delta.x)*.334)*max(0.,sin(.803*time))*step(0.,delta.x);
    }
    return c;
  }
`

const waves = `
  vec3 lake(vec2 p,vec3 top,vec3 dusk,vec3 shine){
    float y=uv0.y, depth=clamp(-p.y,0.,1.);
    float dist=1./(.11+depth);
    vec2 coords=vec2(p.x,1.)*dist;
    vec2 v=coords*vec2(5.4,14.);
    float low=noise(v+vec2(time*.39,time*-.644));
    float wave=noise(v*vec2(2.3,1.4)+vec2(-time*.84,time*.62));
    float fine=noise(v*vec2(3.96,2.53)+vec2(time*.85,time*.911));
    float h=low*.56+wave*.332+fine*.22-.554;
    vec3 water=mix(top,dusk*.618,smoothstep(.0,.58,y));
    water+=vec3(.004,.052,.089)*(1.-weather.y);
    water+=h*.122;
    float light=bell((p.x-.082+h*.138)/(.074+depth*.239));
    float flicker=smoothstep(.095,.343,h);
    water+=light*shine*(.198+.89*flicker)*(.48+1.09*y);
    water+=shine*(.035+.047*sin(44.*p.x))*exp(-depth*5.);
    float shadow=length(vec2((abs(p.x*size.y)-bank)*.254,(y-.392)*6.764));
    vec2 boat=(uv0-vec2(.5,.427))*size-barge;
    float occlusion=length(boat*vec2(.521,1.92));
    water*=1.-.565*max(1.-smoothstep(.45,1.1,shadow),1.-smoothstep(.63,1.35,occlusion));
    float sheen=(.125+depth*.98);
    vec2 offset=vec2(.044*h,.159*h+.034*(fine-.5))*sheen;
    vec4 mirror=texture2D(reflection,screen+offset*vec2(size.y/size.x,1./windowBox.x));
    float fade=mix(.11,.82,smoothstep(.01,.552,y));
    fade*=.78+.22*low;
    water=water*(1.-fade*mirror.a)+mirror.rgb*fade;
    water+=vec3(.21,.36,.43)*(.225*bell((h-.189)*42.)+.13*bell((h+.23)*38.))*(.29+depth);
    float wake=length(boat*vec2(.441,1.837));
    float trim=bell((wake-.918-h*.264)*16.)*smoothstep(.36,.74,wave);
    water+=vec3(.631,.796,.824)*trim*(.22+.334*wave);
    float swirl=abs(boat.y)-.24+.137*boat.x;
    water+=shine*max(0.,-boat.x*.283)*bell((swirl+h*.127)*16.)*bell(boat.x*.271)*low;
    float eaves=length(vec2((abs(p.x*size.y)-bank)*.316,(y-.419)*12.814));
    water+=shine*bell((eaves-1.-h*.37)*29.)*.334*wave;
    return water;
  }
  void main(){
    float outside=1.;
    if(windowBox.z>0.){
      vec2 ray=screen*2.-1.;
      float radius=length(ray);
      outside=smoothstep(-.354,.336,radius+.34-2.132*windowBox.z);
      if(outside==0.) discard;
    }
    float d=weather.x;
    vec3 top=mix(vec3(.052,.077,.176),vec3(.157,.12,.251),d);
    vec3 dusk=mix(vec3(.311,.405,.691),vec3(.929,.398,.268),d);
    dusk=mix(dusk,vec3(.713,.329,.694),weather.y);
    vec3 shine=mix(vec3(.931,.918,.779),vec3(1.,.736,.355),d);
    vec2 p=(uv0-vec2(.5,edge))*vec2(size.x/size.y,1.);
    vec3 c=uv0.y>=edge?sky(p,top,dusk,shine):lake(p,top,dusk,shine);
    c=mix(c,top,.49*smoothstep(.815,1.,uv0.y));
    c*=1.-.35*pow(abs(uv0.x*2.-1.),4.);
    gl_FragColor=vec4((c+.008*(hash(gl_FragCoord.xy)-.5))*outside,outside);
  }
`

export function water(tide: Tide, reflection: Texture) {
  const [warmth, plum] = weather[tide.from]
  const uniforms = {
    windowBox: { value: new Vector3(1, 0, 0) },
    size: { value: new Vector2() },
    barge: { value: new Vector2() },
    time: { value: 0 },
    bank: { value: 0 },
    reflection: { value: reflection },
    weather: { value: new Vector2(tide.dawn ? 0.86 : warmth, plum) },
    beacon: {
      value:
        tide.beacon && tide.left !== 'marketdata' && tide.right !== 'marketdata'
          ? 1
          : 0,
    },
  }
  const material = new ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: `varying vec2 uv0, screen;
    uniform vec3 windowBox;
    void main(){
      screen=uv;
      uv0=vec2(uv.x,uv.y*windowBox.x+windowBox.y);
      gl_Position=vec4(position.xy,.99999,1.);
    }`,
    fragmentShader: atmosphere + waves,
  })
  const plane = new Mesh(new PlaneGeometry(2, 2), material)
  plane.renderOrder = -1
  plane.frustumCulled = false
  return { plane, uniforms }
}
