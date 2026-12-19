import { useMemo } from 'react'
import { Vector2 } from 'three'

// The sun crosses the office in six interviews. Project the four window
// uprights onto the leather, keeping the contact shadows under the props.
export function WindowLight({
  hour,
  cupX,
  cupZ,
}: {
  hour: number
  cupX: number
  cupZ: number
}) {
  const uniforms = useMemo(
    () => ({
      hour: { value: hour },
      mug: { value: new Vector2(cupX, cupZ) },
    }),
    [hour, cupX, cupZ],
  )
  return (
    <mesh
      position={[0, 0.8906, 1.7]}
      rotation-x={-Math.PI / 2}
      renderOrder={-1}
      raycast={() => {}}
    >
      <planeGeometry args={[10.67, 1.57]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        premultipliedAlpha
        uniforms={uniforms}
        vertexShader={`
          varying vec2 point;
          void main(){
            vec4 world=modelMatrix*vec4(position,1.);
            point=world.xz;
            gl_Position=projectionMatrix*viewMatrix*world;
          }`}
        fragmentShader={`
          varying vec2 point;
          uniform float hour;
          uniform vec2 mug;
          float occlusion(vec2 p, vec2 r){
            vec2 q=p/r;
            return exp(-dot(q,q));
          }
          void main(){
            vec2 p=point;
            float angle=(4.-1.3*hour)/7.;
            float pane=abs(p.x+angle*(p.y+2.24));
            float dist=min(abs(pane-2.49),abs(pane-3.95));
            float frame=smoothstep(.018,.19,dist);
            float focus=occlusion(vec2(p.x+angle*p.y-.6*angle,p.y-.88),vec2(3.42,1.47));
            float strength=(1.-.73*smoothstep(3.,6.,hour))*focus;
            float skip=smoothstep(.84,1.04,p.y)*(1.-smoothstep(2.37,2.5,p.y));
            float sheen=strength*(.095+.17*frame)*skip;
            float edge=abs(p.y-2.31);
            float dash=smoothstep(-.34,.17,cos(88.*p.x));
            float thread=(1.-smoothstep(.006,.009+fwidth(edge),edge))*dash;
            sheen+=thread*.32;
            vec3 light=mix(vec3(1.,.73,.34),vec3(.46,.75,1.),smoothstep(4.,6.,hour));
            float shade=occlusion(p-mug,vec2(.28,.24))+
              occlusion(p-vec2(-1.53,1.42),vec2(.9,.41))+
              occlusion(p-vec2(2.43,1.58),vec2(.69,.67))+
              occlusion(p-vec2(3.4,1.18),vec2(.54,.48))+
              occlusion(p-vec2(-2.75,1.19),vec2(.72,.5));
            shade=min(.72,.79*shade+(1.-frame)*strength*.29)*skip;
            vec3 color=vec3(.108,.047,.098)*shade+light*sheen*(1.-shade);
            gl_FragColor=vec4(color,shade+sheen*(1.-shade));
          }`}
      />
    </mesh>
  )
}
