import { useMemo, type Ref } from 'react'
import type { ShaderMaterial } from 'three'
import { course, heading, tugCount } from './tug-route'

// Bend four small strips along the same course as the tugs. The foam
// breaks up in water coordinates while the signal travels with the hull.
const vertexShader = `
  uniform float bearing;
  uniform float answering;
  varying vec2 trail;
  varying vec2 water;
  varying float reply;
  void main(){
    vec2 track=vec2(${course.width},${course.depth});
    float age=mix(-1.,3.54,uv.x);
    float a=bearing-float(gl_InstanceID)*${(2 * Math.PI) / tugCount}+${course.rate}*age;
    vec2 point=vec2(cos(a),sin(a));
    float turn=${course.bend}*pow(max(0.,point.y),3.);
    vec2 across=vec2(track.y+4.*turn,track.x)*point;
    track.y+=turn;
    float side=(uv.y-.5)*1.96;
    water=point*track+side*normalize(across);
    trail=vec2(age*${course.rate}*length(across),side);
    reply=float(float(gl_InstanceID)==answering);
    gl_Position=projectionMatrix*viewMatrix*vec4(water.x,-.324,water.y,1.);
  }`

const fragmentShader = `
  uniform float flash;
  uniform float opened;
  varying vec2 trail;
  varying vec2 water;
  varying float reply;
  void main(){
    float aft=trail.x;
    float wave=sin(dot(water,vec2(14.,37.)))+sin(dot(water,vec2(48.,-23.)));
    float chop=sin(dot(water,vec2(-19.,61.))+1.31*wave);
    float d=abs(trail.y+.021*wave+.012*chop);
    float wake=smoothstep(-.36,.18,aft)*(1.-smoothstep(.46,1.77,aft));
    float width=.144+.291*aft;
    float edge=abs(d-width);
    float foam=1.-smoothstep(.006,.044+.048*aft,edge);
    float broken=smoothstep(-.7,1.1,wave+.6*chop);
    float wash=.51*(1.-smoothstep(0.,.23+.13*aft,d))*smoothstep(.26,.62,aft);
    float density=wake*(foam*(.55+.38*broken)+wash*(.34+.66*broken));
    float keel=length(trail*vec2(1.65,3.94));
    float shade=.68*(1.-smoothstep(.33,1.13,keel));
    vec3 color=mix(vec3(.016,.094,.15),vec3(.64,.98,1.),smoothstep(.0,.42,density));
    float shimmer=exp(-6.8*abs(aft)-3.86*d)*(.4+.6*broken);
    vec3 lamp=mix(vec3(1.,.54,.14),vec3(.06,1.,.88),reply);
    float shine=shimmer*(.47+1.63*reply*flash);
    float traced=smoothstep(.3,1.18,opened)*(1.-.76*smoothstep(3.8,8.1,opened));
    color=mix(color,vec3(.18,1.,.86),traced*smoothstep(.0,.25,density));
    density+=traced*wake*(.6*foam+.38*wash);
    gl_FragColor=vec4(mix(color,lamp,clamp(4.*shine,0.,1.)),min(.93,density+shade+shine));
  }`

export function reflectSignal(
  foam: ShaderMaterial,
  time: number,
  boat: number,
  brightness: number,
  opened: number,
) {
  foam.uniforms.bearing.value = heading(0, time)
  foam.uniforms.answering.value = brightness ? boat : -1
  foam.uniforms.flash.value = brightness
  foam.uniforms.opened.value = opened
}
export function Wakes({ ref }: { ref: Ref<ShaderMaterial> }) {
  const uniforms = useMemo(
    () => ({
      bearing: { value: 0 },
      answering: { value: -1 },
      flash: { value: 0 },
      opened: { value: 0 },
    }),
    [],
  )
  return (
    <instancedMesh
      args={[undefined, undefined, tugCount]}
      frustumCulled={false}
      raycast={() => {}}
    >
      <planeGeometry args={[1, 1, 18, 1]} />
      <shaderMaterial
        ref={ref}
        index0AttributeName="uv"
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </instancedMesh>
  )
}
