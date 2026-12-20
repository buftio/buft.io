import { useMemo } from 'react'
import * as T from 'three'

// The trailer's reflected windows and nine lamps, in view space so they
// stay readable across the much steeper angles of the walking camera.
const vertex = `
varying vec3 face, ray;
varying float height;
void main(){
  vec4 point=modelViewMatrix*vec4(position,1.);
  face=normalMatrix*normal;
  ray=point.xyz;
  height=position.y;
  gl_Position=projectionMatrix*point;
}`
const fragment = `
varying vec3 face, ray;
varying float height;
uniform vec3 dye;
uniform bool bottle;
float peak(vec3 a,vec3 b,float n){
  return pow(max(0.,dot(a,normalize(b))),n);
}
void main(){
  vec3 n=normalize(face);
  vec3 eye=normalize(ray);
  vec3 refl=reflect(eye,n);
  float d=clamp(-dot(n,eye),0.,1.);
  vec3 inner=refract(eye,n,1./1.506);
  vec3 back=normalize(n-2.*dot(n,inner)*inner);
  vec3 through=refract(inner,-back,1.506);
  float rim=pow(1.-d,2.);
  float bar=abs(fract(atan(refl.x,refl.z)*4.1)-.5);
  float panes=(1.-smoothstep(.32,.43,bar))*smoothstep(.18,.27,refl.y)*(1.-smoothstep(.62,.69,refl.y));
  float caustic=peak(through,vec3(.15,.46,-1.),18.);
  vec3 tint=dye*(.35+.68*rim+.85*caustic+.22*max(-n.y,0.));
  if(bottle){
    float meniscus=height-.83;
    tint+=dye*(.15+.34*exp(-abs(meniscus)*32.)+.11*sin(height*6.3));
    tint+=vec3(.29,.54,.65)*smoothstep(-.012,.012,meniscus)*.49;
  }else{
    vec2 q=vec2(through.x*7.4,through.y-.15-through.x*through.x*.38);
    vec2 lamp=vec2(fract(q.x+.5)-.5,q.y*7.4);
    float size=dot(lamp,lamp);
    tint+=vec3(1.,.65,.19)*(exp(-size*18.)+.22*exp(-size*4.))*step(abs(q.x),4.5);
    tint+=dye*.45*exp(-abs(d-.41)*13.);
  }
  tint+=vec3(.91,.77,.54)*panes*(.21+.37*rim);
  tint+=vec3(1.,.89,.72)*(peak(refl,vec3(-.56,.76,.41),29.)+peak(refl,vec3(.87,.38,-.3),94.));
  tint+=vec3(.4,.73,1.)*(rim*.69+.49*peak(refl,vec3(.86,-.21,-.51),9.));
  gl_FragColor=vec4(tint,1.);
}`
export function Glass({
  color,
  bottle = false,
}: {
  color: string
  bottle?: boolean
}) {
  const uniforms = useMemo(
    () => ({
      dye: { value: new T.Color(color).convertLinearToSRGB() },
      bottle: { value: bottle },
    }),
    [color, bottle],
  )
  return (
    <shaderMaterial
      vertexShader={vertex}
      fragmentShader={fragment}
      uniforms={uniforms}
    />
  )
}
export function Bead({ red = false }: { red?: boolean }) {
  return (
    <mesh castShadow>
      <sphereGeometry args={[red ? 0.223 : 0.177, red ? 28 : 22, 16]} />
      <Glass color={red ? '#ff1237' : '#39336a'} />
    </mesh>
  )
}
