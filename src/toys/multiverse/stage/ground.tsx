import * as T from 'three'
import { useMemo } from 'react'
import {
  type Model,
  type XYZ,
  gold,
  ink,
  ivory,
  half,
  random,
} from '@/three/clay/shaded/model'
import { Halo, SetPiece, Shade, tau } from './craft'

const pattern = `
  varying vec3 stone;
  float scratch(vec2 p){
    vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    h+=dot(h,h.zyx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  float wash(vec2 p){
    vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
    return mix(mix(scratch(i),scratch(i+vec2(1.,0.)),a.x),mix(scratch(i+vec2(0.,1.)),scratch(i+vec2(1.)),a.x),a.y);
  }
`
export function patina(type: 'stone' | 'sand' | 'wood' | 'moss' | 'marble') {
  return (shader: T.WebGLProgramParametersWithUniforms) => {
    shader.vertexShader =
      'varying vec3 stone;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      stone=(modelMatrix*vec4(position,1.)).xyz;
    `,
      )
    shader.fragmentShader =
      pattern +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 p=stone.xz+stone.y*vec2(.531,.641);
      float bands=wash(p*.56)+.55*wash(p*1.7)+.31*wash(p*5.2);
      float fleck=wash(p*57.);
      float fine=scratch(floor(p*151.));
      float pigment=.63+.37*bands+.15*(fleck-.5)+.06*(fine-.5);
      ${
        type === 'stone' || type === 'marble'
          ? `
        float vein=sin(p.x*1.8+p.y*3.+bands*7.+.2*wash(p*12.));
        pigment+=smoothstep(.975,1.,vein)*.094;
        pigment-=.13*smoothstep(.91,.99,fleck);
        vec2 r=(p+vec2(wash(p*.81),wash(p*.72))*.25)*.64;
        vec2 f=fract(r),i=floor(r);
        float a=9.,b=9.;
        for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
          vec2 j=vec2(float(x),float(y));
          vec2 w=j+.2+.6*vec2(scratch(i+j),scratch(i+j+vec2(5.3,2.7)))-f;
          float dd=dot(w,w);
          b=min(b,max(a,dd));a=min(a,dd);
        }
        float crack=(1.-smoothstep(.0,.025,b-a))*smoothstep(.34,.79,wash(p*.71));
        pigment-=crack*.39;
        diffuseColor.rgb+=vec3(.023,.017,.022)*smoothstep(.72,.86,fleck);
      `
          : type === 'sand'
            ? `
        float dune=sin(13.*p.x+6.*p.y+bands*8.);
        pigment+=.14*dune*(1.-smoothstep(.06,.27,fwidth(p.x)));
        pigment+=.18*smoothstep(.69,.85,fleck);
      `
            : type === 'wood'
              ? `
        float knot=wash(p*vec2(.51,6.5));
        pigment+=.24*knot+.1*sin(p.y*111.+knot*14.)-.16;
      `
              : `
        pigment+=.31*wash(floor(p*vec2(14.,18.)))-.14;
      `
      }
      diffuseColor.rgb*=pigment;
    `,
      )
  }
}

export function Floor({
  color,
  type = 'stone',
  size = 52,
}: {
  color: string
  type?: Parameters<typeof patina>[0]
  size?: number
}) {
  const shader = useMemo(() => patina(type), [type])
  return (
    <mesh rotation-x={-half} position-y={-0.003} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial
        key={type}
        color={color}
        roughness={0.92}
        onBeforeCompile={shader}
        customProgramCacheKey={() => type}
      />
    </mesh>
  )
}
export function Horizon({
  sun = '#ffd690',
  air = '#bc7480',
  top = '#2c2148',
  offset = -0.18,
}: {
  sun?: string
  air?: string
  top?: string
  offset?: number
}) {
  const uniforms = useMemo(
    () => ({
      sun: { value: new T.Color(sun).convertLinearToSRGB() },
      mist: { value: new T.Color(air).convertLinearToSRGB() },
      zenith: { value: new T.Color(top).convertLinearToSRGB() },
      offset: { value: offset },
    }),
    [sun, air, top, offset],
  )
  return (
    <mesh renderOrder={-99} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
        vertexShader={`varying vec3 ray;void main(){
        ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }`}
        fragmentShader={`
        varying vec3 ray;uniform vec3 sun,mist,zenith;uniform float offset;
        void main(){
          vec3 d=normalize(ray);
          float r=length(d-normalize(vec3(offset,.156,-1.)));
          vec3 c=mix(mist,zenith,smoothstep(-.02,.71,d.y));
          c+=sun*.53*exp(-4.4*r);
          c=mix(c,sun,1.-smoothstep(.111,.114,r));
          float cloud=sin(d.x*11.+d.y*12.)*.018+sin(d.z*19.)*.008;
          c+=sun*exp(-abs(d.y-.131+cloud)*110.)*.23;
          gl_FragColor=vec4(c,1.);
        }`}
      />
    </mesh>
  )
}
export function cable(
  m: Model,
  a: XYZ,
  b: XYZ,
  n = 15,
  drop = 1.08,
  lit = true,
) {
  let prev = a
  for (let i = 1; i <= n; i++) {
    const t = i / n
    const p: XYZ = [
      a[0] + t * (b[0] - a[0]),
      a[1] + t * (b[1] - a[1]) - drop * 4 * t * (1 - t),
      a[2] + t * (b[2] - a[2]),
    ]
    m.rod(ink, prev, p, 0.022)
    if (i < n) {
      m.rod(ink, p, [p[0], p[1] - 0.155, p[2]], 0.014)
      if (lit)
        m.bulb(
          [p[0], p[1] - 0.21, p[2]],
          0.073,
          0.72,
          i % 3 ? '#ffda80' : ivory,
        )
      else m.oval('#727288', [p[0], p[1] - 0.21, p[2]], [0.07, 0.09, 0.07])
    }
    prev = p
  }
}
function arch(m: Model) {
  for (const s of [-1, 1]) {
    const x = s * 1.04
    m.box('#94503e', [x, 1.17, 0], [0.43, 2.46, 0.52])
    for (const h of [0.14, 0.39, 2.07, 2.28])
      m.box(gold, [x, h, 0], [0.53, 0.094, 0.62])
    m.rod('#724832', [x, 0.26, 0.29], [x, 2.13, 0.29], 0.047)
    m.oval(gold, [x, 1.37, 0.33], [0.11, 0.22, 0.09])
  }
  const arc = new T.TorusGeometry(1.04, 0.25, 8, 24, Math.PI)
  m.put(arc, '#914938', [0, 2.34, 0])
  m.put(
    new T.TorusGeometry(1.04, 0.047, 7, 28, Math.PI),
    gold,
    [0, 2.34, 0.245],
  )
  for (let i = 0; i < 11; i++) {
    const a = (i * Math.PI) / 10
    m.box(
      i % 5 ? '#a76040' : '#b98246',
      [1.04 * Math.cos(a), 2.34 + 1.04 * Math.sin(a), 0],
      [0.5, 0.21, 0.54],
      [0, 0, a],
    )
  }
  m.ring(gold, [0, 3.31, 0.27], 0.223, undefined, true)
}
export function Gate({
  at,
  open,
  turn = 0,
}: {
  at: XYZ
  open: boolean
  turn?: number
}) {
  return (
    <group position={at} rotation-y={turn}>
      <SetPiece build={arch} />
      <Shade r={1.8} d={0.85} />
      {open && (
        <>
          <Halo at={[0, 1.54, 0]} size={3} strength={0.81} />
          <mesh position-y={1.37}>
            <planeGeometry args={[1.74, 2.74]} />
            <shaderMaterial
              side={T.DoubleSide}
              transparent
              depthWrite={false}
              blending={T.AdditiveBlending}
              vertexShader={`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
              fragmentShader={`varying vec2 p;void main(){float bright=pow(abs(2.*p.x-1.),3.);gl_FragColor=vec4(1.,.59,.19,(.17+.73*bright)*(1.-smoothstep(.86,1.,p.y)));}`}
            />
          </mesh>
        </>
      )}
    </group>
  )
}
export function rubble(
  m: Model,
  n: number,
  w: number,
  h: number,
  colors: string[],
) {
  const rnd = random(6507 + n)
  for (let i = 0; i < n; i++) {
    const x = (rnd() - 0.5) * w,
      z = (rnd() - 0.5) * h,
      r = 0.024 + rnd() ** 3 * 0.117
    m.oval(
      colors[i % colors.length],
      [x, 0.003, z],
      [r, r * 0.42, r * 0.74],
      [0, rnd() * tau, 0],
    )
  }
}
