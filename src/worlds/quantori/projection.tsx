import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  type BufferGeometry,
  Color,
  CylinderGeometry,
  MathUtils,
  Quaternion,
  SphereGeometry,
  Vector2,
  Vector3,
  type Group,
  type ShaderMaterial,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { candidates } from '@/lib/fragments'
import { tint } from './models/specimen'

const up = new Vector3(0, 1, 0)
const arm = new CylinderGeometry(0.045, 0.045, 1, 12)
const atom = new SphereGeometry(0.145, 24, 16)
const facet = new SphereGeometry(0.5, 10, 6)
function molecule({ cells, color }: (typeof candidates)[number]) {
  const x = cells.map((p) => p[0]),
    y = cells.map((p) => p[1])
  const cx = (Math.min(...x) + Math.max(...x)) / 2,
    cy = (Math.min(...y) + Math.max(...y)) / 2
  const width = Math.max(...x) - Math.min(...x)
  const unit = width === 3 ? 0.35 : 0.406
  const nodes = cells.map(
    ([a, b], i) =>
      new Vector3(
        (a - cx) * unit,
        (b - cy) * unit,
        [0.1, -0.12, 0.06, 0.18, -0.16][i],
      ),
  )
  const edges: [number, number][] = []
  cells.forEach(([a, b], i) =>
    cells.slice(0, i).forEach(([u, v], j) => {
      if (Math.abs(a - u) + Math.abs(b - v) === 1) edges.push([i, j])
    }),
  )
  function build() {
    const parts = nodes.flatMap((p, i) => {
      const hue = new Color(color).lerp(
        new Color('#fff0bd'),
        i === 0 ? 0.5 : i % 2 ? 0.13 : 0,
      )
      const bead = tint(
        atom.clone().translate(p.x, p.y, p.z),
        '#' + hue.getHexString(),
        true,
      )
      const highlight = tint(
        facet
          .clone()
          .scale(0.055, 0.032, 0.012)
          .translate(p.x + 0.053, p.y + 0.077, p.z + 0.113),
        '#fff8db',
      )
      return [bead, highlight]
    })
    for (const [i, j] of edges) {
      const center = nodes[i].clone().lerp(nodes[j], 0.5)
      const axis = nodes[i].clone().sub(nodes[j])
      parts.push(
        tint(
          arm
            .clone()
            .scale(1, axis.length(), 1)
            .applyQuaternion(
              new Quaternion().setFromUnitVectors(up, axis.normalize()),
            )
            .translate(center.x, center.y, center.z),
          '#ffcf8b',
          true,
        ),
      )
    }
    return mergeGeometries(parts)
  }
  let geometry: BufferGeometry | undefined
  return {
    nodes,
    tip: y.indexOf(Math.max(...y)),
    edges,
    color,
    get geometry() {
      return (geometry ??= build())
    },
  }
}

export const molecules = candidates.map(molecule)

// A single lit plate. Both outlines use the same bonds and atom centres as
// the miniature, projected along the light axis in the lamp's local frame.
const vertexShader = `
  varying vec2 plate;
  void main(){
    plate=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const fragmentShader = `
  varying vec2 plate;
  uniform vec2 target[5];
  uniform vec2 shadowAtoms[5];
  uniform int nodeCount;
  uniform int bondCount;
  uniform ivec2 bonds[5];
  uniform float fit;
  uniform float seated;
  uniform float hint;

  float segment(vec2 p, vec2 a, vec2 b){
    vec2 ab=b-a;
    float t=clamp(dot(p-a,ab)/max(dot(ab,ab),.00001),0.,1.);
    return length(p-a-t*ab);
  }
  void main(){
    float r=length(plate*vec2(1.,1.1));
    if(r>.895)discard;
    float goal=1.,shade=1.;
    for(int i=0;i<5;i++){
      if(i<nodeCount){
        goal=min(goal,length(plate-target[i])-.15);
        shade=min(shade,length(plate-shadowAtoms[i])-.14);
      }
      if(i<bondCount){
        int a=bonds[i].x,b=bonds[i].y;
        goal=min(goal,segment(plate,target[a],target[b])-.067);
        shade=min(shade,segment(plate,shadowAtoms[a],shadowAtoms[b])-.055);
      }
    }
    float aa=max(.004,fwidth(plate.x)*.8);
    vec3 light=vec3(.14,.51,.61);
    vec3 warm=vec3(1.,.53,.12);
    float contact=1.-smoothstep(.02,.075,abs(goal));
    vec3 glow=mix(light,warm,fit);
    vec3 color=mix(vec3(.012,.02,.065),vec3(.032,.116,.18),1.-smoothstep(.38,.93,r));
    vec2 grid=abs(fract(plate*6.+.5)-.5);
    color+=light*.048*(1.-smoothstep(.002,max(.003,aa*5.),min(grid.x,grid.y)));
    if(r>.65){
      // Reflected window panes stay outside the molecular silhouettes.
      float arc=abs(plate.x-.43*plate.y);
      float edge=smoothstep(.65,.87,r);
      float pane=smoothstep(.48,.53,arc)-smoothstep(.76,.82,arc);
      float strip=1.-smoothstep(.004,.014+aa,abs(arc-.444));
      color+=vec3(.23,.56,.72)*edge*(.23*pane+.12*strip);
      float a=atan(plate.y*1.1,plate.x);
      float tick=smoothstep(.46,.99,cos(a*60.));
      float major=smoothstep(.64,.99,cos(a*12.));
      float scale=smoothstep(.84-.036*major,.85-.036*major,r);
      color+=glow*scale*tick*(.31+.35*major);
      float spec=exp(-abs(r-.81)*108.)*smoothstep(.42,.77,plate.y-.55*plate.x);
      color+=vec3(.37,.87,1.)*spec;
    }
    color+=glow*.19*exp(-abs(.821-r)*160.);
    color+=glow*.48*exp(-abs(.879-r)*83.);
    float halo=exp(-max(0.,shade)*10.);
    color+=light*.085*halo+warm*.18*halo*exp(-abs(goal)*10.);
    color=mix(color,vec3(.007,.012,.036),1.-smoothstep(-aa,aa,shade));
    float edge=1.-smoothstep(.006,.011+aa,abs(shade));
    color=mix(color,mix(vec3(.082,.78,1.),warm,contact),edge);
    color+=warm*(.09+.26*hint)*exp(-abs(goal)*15.);
    color+=warm*.065*(1.-smoothstep(-aa,aa,goal));
    color=mix(color,vec3(1.,.56,.095),1.-smoothstep(.009,.015+aa,abs(goal)));
    color+=warm*.24*seated*exp(-abs(goal)*12.);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }
`

export function Projection({
  index,
  rotor,
  hint,
  lock,
}: {
  index: number
  rotor: RefObject<Group | null>
  hint: boolean
  lock: RefObject<{ close: number; park: number }>
}) {
  const { nodes, edges, tip } = molecules[index]
  const shader = useRef<ShaderMaterial>(null)
  const scratch = useMemo(() => new Vector3(), [])
  const uniforms = useMemo(
    () => ({
      target: {
        value: Array.from(
          { length: 5 },
          (_, i) => new Vector2(nodes[i]?.x ?? 0, nodes[i]?.y ?? 0),
        ),
      },
      shadowAtoms: { value: Array.from({ length: 5 }, () => new Vector2()) },
      bonds: {
        value: new Int32Array([
          ...edges.flat(),
          ...Array(10 - edges.length * 2).fill(0),
        ]),
      },
      nodeCount: { value: nodes.length },
      bondCount: { value: edges.length },
      fit: { value: 0 },
      hint: { value: 0 },
      seated: { value: 0 },
    }),
    [nodes, edges],
  )
  useFrame(() => {
    if (!rotor.current || !shader.current) return
    const plate = shader.current.uniforms
    let error = 0
    nodes.forEach((v, i) => {
      scratch.copy(v).applyQuaternion(rotor.current!.quaternion)
      const p = plate.shadowAtoms.value[i].set(scratch.x, scratch.y)
      error = Math.max(error, p.distanceTo(plate.target.value[i]))
    })
    const fit = 1 - MathUtils.smoothstep(error, 0.02, 0.24)
    const { close, park } = lock.current
    // Leave the top atom just outside its outline until release.
    plate.shadowAtoms.value[tip].y += 0.1 * fit * (1 - close)
    plate.fit.value = fit * (1 - park)
    plate.hint.value = Number(hint)
    plate.seated.value = close * (1 - park)
  })
  return (
    <mesh position-z={0.04}>
      <planeGeometry args={[1.8, 1.64]} />
      <shaderMaterial
        ref={shader}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        toneMapped={false}
      />
    </mesh>
  )
}
