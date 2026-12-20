import * as T from 'three'
import type { Take } from './take'

const vertex = `
 in vec3 position;
 in vec2 uv;
 out vec2 p;
 void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const common = `
 precision highp float;
 in vec2 p;
 out vec4 result;
 uniform sampler2D src;
 uniform vec2 px;
 float energy(vec3 c){return dot(c,vec3(.23,.65,.12));}
 float roll(vec2 f) {
   vec3 q=fract(vec3(f.xyx)*vec3(.1031,.103,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
`
const develop = `
 uniform highp sampler2D depthMap;
 uniform vec2 clip;
 uniform float contact;
 uniform vec2 film;
 float depth(vec2 u) {
   float v=texture(depthMap,u).r;
   return clip.x*clip.y/(clip.y+(clip.x-clip.y)*v);
 }
 vec3 pos(vec2 uv){return vec3((uv*2.-1.)*film,-1.)*depth(uv);}
 void main(){
   float z=depth(p);
   vec3 c=max(vec3(0.),texture(src,p).rgb);
   if(contact>.01 && z<55.) {
     vec3 center=pos(p);
     vec3 dx=pos(p+vec2(px.x,0.))-center;
     vec3 dy=pos(p+vec2(0.,px.y))-center;
     vec3 bx=center-pos(p-vec2(px.x,0.));
     vec3 by=center-pos(p-vec2(0.,px.y));
     vec3 N=normalize(cross(abs(dx.z)<abs(bx.z)?dx:bx,abs(dy.z)<abs(by.z)?dy:by));
     float spin=roll(gl_FragCoord.xy)*6.283;
     vec2 d=vec2(cos(spin),sin(spin));
     float ao=0.;
     float radius=min(.36,z*.119*film.y);
     for(int i=0;i<18;i++){
       d=mat2(-.73737,.67549,-.67549,-.73737)*d;
       float t=(float(i)+.55)/18.;
       vec3 v=pos(p+d*(.035+.965*t*t)*radius/(2.*film*z))-center;
       float l=length(v);
       ao+=max(dot(N,v/max(l,1.e-5))-.088,0.)*(1.-smoothstep(.1*radius,1.73*radius,l));
     }
     c*=exp(-ao*.14*contact/(1.+energy(c)));
   }
   result=vec4(min(vec3(21.),c),z);
 }
`

const aperture = `
 uniform float focus,iris;
 float coc(float z){return clamp(iris*(1.-focus/max(.001,z)),-.046,.037);}
 void main(){
   vec4 m=texture(src,p);
   float center=coc(m.w);
   if(iris<.0002){result=vec4(m.xyz,1.);return;}
   float extent=abs(center);
   vec2 stretch=vec2(px.x/px.y*.90,1.);
   for(int i=0;i<12;i++){
     float a=float(i)*2.39996323;
     vec2 offset=vec2(cos(a),sin(a))*(i<6?.009:.025);
     extent=max(extent,-coc(texture(src,p+offset*stretch).w));
   }
   if(extent<px.y*.8){result=vec4(m.rgb,1.);return;}
   float seed=roll(gl_FragCoord.xy);
   float a=seed*6.283185;
   vec2 v=vec2(cos(a),sin(a));
   vec3 base=m.xyz;
   float w=1.;
   vec4 front=vec4(0.);
   float alpha=0.;
   const int taps=BLADES;
   for(int i=0;i<taps;i++){
      float q=(float(i)+seed)/float(taps);
      v=mat2(-.73737,.67549,-.67549,-.73737)*v;
      float r=extent*sqrt(q);
      vec4 sample4=texture(src,p+v*stretch*r);
      float s=coc(sample4.w);
      float cover=1.-smoothstep(abs(s)-px.y,abs(s)+px.y,r);
      float edge=.9+.2*smoothstep(.7,1.,r/max(px.y,abs(s)));
      float weight=edge*(1.+.24*min(energy(sample4.xyz),3.));
      if(s<center-.0025&&s<-.00125){
        float k=cover*weight;
        front+=vec4(sample4.xyz,1.)*k;
        alpha+=cover;
      }else if(!(s<center-.004&&s>=0.)){
        float k=weight*(1.-smoothstep(abs(center)-px.y,abs(center)+px.y,r));
        base+=k*sample4.xyz;
        w+=k;
      }
    }
    vec3 c=base/w;
    if(front.w>.0)c=mix(c,front.xyz/front.w,clamp(alpha/float(taps)*1.75,0.,1.));
    result=vec4(mix(m.xyz,c,smoothstep(.4,1.55,extent/px.y)),1.);
 }
`

const scatter = `
 uniform bool first;
 vec3 tap(vec2 d){
   vec3 c=texture(src,p+px*d).rgb;
   if(first)c*=smoothstep(.42,1.56,max(c.r,max(c.g,c.b)));
   return c;
 }
 void main(){
   vec3 sum=tap(vec2(0.))*4.;
   for(int i=0;i<4;i++){
     vec2 v=vec2(i<2?-1.:1.,i%2==0?-1.:1.);
     sum+=tap(v*1.18)*2.+tap(v*2.4);
     sum+=tap(vec2(v.x*3.79,v.y*.68));
   }
   result=vec4(sum/20.,1.);
 }
`
const grade = `
 uniform sampler2D fine,soft,wide,haze;
 uniform float exposure,glow,vignette,warmth,sat,gain,seed;
 uniform vec3 flare;
 vec3 shoulder(vec3 x){
   vec3 s=x*(2.25*x+.17)/(x*(2.21*x+.87)+.17);
   return max(vec3(0.),mix(s,vec3(energy(s)),.17*smoothstep(1.2,5.,energy(x))));
 }
 void main(){
   vec2 center=p-.5;
   float r2=dot(center,center);
   vec2 d=center*r2*.0021;
   vec3 c=texture(src,p).rgb;
   c.r=texture(src,p+d).r;
   c.b=texture(src,p-d).b;
   vec3 blooming=.17*texture(fine,p).rgb+.22*texture(soft,p).rgb+.24*texture(wide,p).rgb+.4*texture(haze,p).rgb;
   vec3 streak=vec3(0.);
   for(int i=-8;i<=8;i++){
     float k=float(i)/8.;
     streak+=texture(soft,p+vec2(k*.19,0.)).rgb*(1.-abs(k));
   }
   c+=glow*(blooming*.64+streak*.019*vec3(.91,.83,1.17));
   vec2 beam=(p-flare.xy)*vec2(1.778,1.);
   float dist=length(beam);
   vec3 sun=vec3(1.0,.62,.28);
   c+=flare.z*(sun*(.44*exp(-dist*3.7)+2.3*exp(-dist*16.)+.92*exp(-abs(beam.y)*140.-abs(beam.x)*1.82))+
   vec3(.29,.51,.79)*(.21*exp(-length(center+(flare.xy-.5)*.7)*7.)+.087*exp(-length(center+(flare.xy-.5)*.33)*8.)));
   c*=mix(vec3(.84,.97,1.2),vec3(1.24,.98,.79),.5+.5*warmth);
   c=shoulder(c*exposure*max(.03,1.-r2*vignette*1.86));
   c=mix(vec3(energy(c)),c,sat);
   c=pow(max(vec3(.000002),c),vec3(.477));
   c=c*(1.081-.08*c)-.02+vec3(.004,.009,.023)*(1.-c);
   float n=roll(gl_FragCoord.xy+seed*17.34)-roll(gl_FragCoord.yx+seed*8.11);
   c+=n*(.014+.026*energy(c));
   result=vec4(clamp(c*gain,0.,1.),1.);
 }
`

type Input = Record<string, unknown>
function pass(code: string) {
  return new T.RawShaderMaterial({
    vertexShader: vertex,
    fragmentShader: common + code,
    glslVersion: T.GLSL3,
    depthWrite: false,
    depthTest: false,
  })
}
function target(w: number, h: number, depth = false) {
  const rt = new T.WebGLRenderTarget(w, h, {
    type: T.HalfFloatType,
    depthBuffer: depth,
    samples: depth ? 4 : 0,
  })
  if (depth) rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType)
  return rt
}
export function lens(gl: T.WebGLRenderer, w: number, h: number) {
  const body = target(w, h, true)
  const negative = target(w, h),
    focus = target(w, h)
  const chain = [2, 4, 8, 16].map((k) => target((w / k) | 0, (h / k) | 0))
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), pass(develop))
  quad.frustumCulled = false
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const developFilm = quad.material
  const blur = pass(aperture.replace('BLADES', w > 1200 ? '96' : '38'))
  const glow = pass(scatter),
    finish = pass(grade)
  function draw(
    mat: T.RawShaderMaterial,
    input: T.WebGLRenderTarget,
    dst: T.WebGLRenderTarget | null,
    values: Input,
  ) {
    gl.setRenderTarget(dst)
    const uniforms = {
      src: input.texture,
      px: [1 / input.width, 1 / input.height],
      ...values,
    }
    for (const [name, value] of Object.entries(uniforms)) {
      const u = mat.uniforms[name]
      if (u) u.value = value
      else mat.uniforms[name] = { value }
    }
    quad.material = mat
    mat.uniformsNeedUpdate = true
    gl.render(quad, flat)
  }
  return (scene: T.Scene, camera: T.PerspectiveCamera, take: Take) => {
    gl.setRenderTarget(body)
    gl.render(scene, camera)
    const height = Math.tan((camera.fov * Math.PI) / 360)
    draw(developFilm, body, negative, {
      depthMap: body.depthTexture,
      contact: take.stock.shadow,
      clip: [camera.near, camera.far],
      film: [height * camera.aspect, height],
    })
    draw(blur, negative, focus, {
      iris: take.lens.iris / 1080,
      focus: take.lens.focus,
    })
    let input = focus
    for (const [i, mip] of chain.entries()) {
      draw(glow, input, mip, { first: i === 0 })
      input = mip
    }
    const [fine, soft, wide, haze] = chain.map((r) => r.texture)
    draw(finish, focus, null, {
      ...take.stock,
      seed:
        take.id === 'pig' || take.id === 'gone'
          ? 17
          : Math.floor(take.frame + 0.5),
      fine,
      soft,
      wide,
      haze,
    })
  }
}
