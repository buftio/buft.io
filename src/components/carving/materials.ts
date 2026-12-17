import * as THREE from 'three'
import { bench } from './table'

const timber = /* glsl */ `
  vec2 panel = p + vec2(0.,.017*p.x);
  float row = floor(panel.y*.647);
  vec2 board = vec2(panel.x + 8.91*row, fract(panel.y*.647));
  vec3 pores = noiseAt(board*vec2(21.,128.));
  vec3 pulp = noiseAt(board*vec2(.43,4.2));
  vec2 knot = vec2(.373*(p.x-5.62*cos(row*4.18)),board.y-.486);
  float knotRadius = length(knot);
  float ring = exp(-12.*knotRadius*knotRadius);
  float grainY=board.y + .054*pulp.g + .13*ring*sign(knot.y)*smoothstep(0.,.16,abs(knot.y));
  vec2 u = vec2(board.x,grainY);
  vec3 grain = noiseAt(u*vec2(1.54,59.));
  float curl = sin((grainY + .007*grain.g)*204.);
  float core = .5+.5*sin(knotRadius*127.+9.*pulp.g);
  float tone = .28 + .084*cos(row*3.8) + .21*grain.r + .084*curl
    + .22*pulp.g + .19*pores.b - .243*core*ring;
  vec3 walnut = mix(vec3(.022,.004,.009),vec3(.218,.053,.022),tone);
  float space = min(board.y,1.-board.y);
  float rim = smoothstep(.01,.014,space)-smoothstep(.014,.019,space);
  walnut*=.3+.7*smoothstep(.002,.012,space);
  walnut+=vec3(.098,.046,.02)*rim;
  walnut+=vec3(.061,.022,.003)*step(.95,pores.b)*smoothstep(.45,.95,pulp.r);
  vec2 toLamp = p-lamp.xy;
  float amber = exp(-.29*dot(toLamp,toLamp))*lamp.z;
  walnut *= vec3(.86,.76,.88)+vec3(4.9,3.56,1.87)*amber;
  vec2 gleam=toLamp-vec2(0.,1.02);
  float polish=exp(-dot(gleam*gleam,vec2(2.23,.403)));
  walnut+=vec3(.53,.172,.024)*polish*lamp.z*(.25+.75*grain.r)*smoothstep(.0,.018,space);
  diffuseColor.rgb=walnut;
`

const cloth = /* glsl */ `
  vec2 cloth = mat2(.992,-.123,.123,.992)*p;
  vec3 linen = noiseAt(cloth*6.);
  float hem = 3.98 - max(abs(cloth.x),abs(cloth.y)*1.01) - .016*linen.r;
  if (hem<0.) discard;
  vec2 weave = cloth * 4.06;
  float weft = sin(cloth.y*293.)*sin(cloth.x*292.);
  float grain = noiseAt(cloth*139.).b;
  float wave = 0.;
  for (int k=0; k<2;k++) {
    vec2 a=fract(weave*.5+float(k)*.5)*2.-1.;
    float r=length(a*vec2(.92,1.18));
    float arc=smoothstep(.15,.39,a.y)*(1.-smoothstep(.91,.98,r));
    wave=max(wave,arc*line(fract(r*4.)-.5,.114));
  }
  float fringe = line(hem-.067,.014)+line(hem-.163,.006);
  float stitch = line(hem-.118,.009)*step(.63,sin((cloth.x+cloth.y)*77.));
  float fold = .5+.5*cos(7.7*hem-.32*linen.r-.34*cos(cloth.y*11.1));
  vec3 blue = mix(vec3(.012,.014,.043),vec3(.033,.075,.141),.4*linen.r+.6*fold);
  blue+=vec3(.043,.092,.124)*wave;
  blue=mix(blue,vec3(.62,.32,.124),.84*fringe+.77*stitch);
  vec2 side = max(abs(p-vec2(.068,.12))-2.69,vec2(0.));
  float shadow = 1.-smoothstep(.37,.93+hover*1.43,length(side - vec2(.0,.45)*hover));
  blue*=(.79+.23*grain+.085*weft)*(.98-.68*shadow);
  blue*=1.-.4*line(hem-.028,.024);
  blue+=vec3(.53,.176,.04)*exp(-.66*dot(p-lamp.xy,p-lamp.xy))*lamp.z;
  diffuseColor.rgb=blue;
`

function plane(
  root: THREE.Group,
  noise: THREE.Texture,
  y: number,
  depth: number,
  z: number,
  body: string,
  lamp: THREE.Vector4,
  hover: { value: number },
) {
  const mat = new THREE.MeshLambertMaterial()
  mat.customProgramCacheKey = () => body
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.grainMap = { value: noise }
    shader.uniforms.lamp = { value: lamp }
    shader.uniforms.hover = hover
    shader.vertexShader =
      'varying vec2 grainUV;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n grainUV=(modelMatrix*vec4(position,1.)).xz;',
      )
    shader.fragmentShader =
      /*glsl*/ `
      uniform sampler2D grainMap;
      uniform vec4 lamp;
      uniform float hover;
      varying vec2 grainUV;
      vec3 noiseAt(vec2 p){return texture2D(grainMap,p/256.).rgb;}
      float line(float x,float width){return 1.-smoothstep(width,width+max(.001,fwidth(x)),abs(x));}
    ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        'vec2 p = grainUV;\n' + body,
      )
  }
  const geometry = new THREE.PlaneGeometry(body === cloth ? 9 : 80, depth)
  geometry.rotateX(-Math.PI / 2)
  const mesh = new THREE.Mesh(geometry, mat)
  mesh.position.set(0, y, z)
  mesh.receiveShadow = true
  mesh.layers.enable(1)
  root.add(mesh)
}

export function desk(
  root: THREE.Group,
  noise: THREE.Texture,
  lamp: THREE.Vector4,
  hover: { value: number },
) {
  plane(root, noise, bench - 0.018, 34, 11.39, timber, lamp, hover)
  plane(root, noise, bench + 0.009, 9, 0, cloth, lamp, hover)
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 80).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: { glass: { value: noise }, t: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec2 p;
        void main() {
          p=position.xz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: /*glsl*/ `
        uniform sampler2D glass;
        uniform float t;
        varying vec2 p;
        void main() {
          vec2 u = p*vec2(.72,3.48);
          vec3 r = texture2D(glass,(u*2.6+vec2(-.09,.54)*t)/256.).rgb;
          vec3 m = texture2D(glass,(u*6.8+vec2(.52,-.42)*t)/256.).rgb;
          vec3 near = texture2D(glass,(p*.92+vec2(-.08,.14)*t)/256.).rgb;
          float sun=exp(-abs(p.x+.91+.41*(near.g-.5))*.94);
          float glow = smoothstep(.57,.95,.62*r.g+.38*m.b);
          vec3 base=mix(vec3(.036,.025,.076),vec3(.52,.085,.049),sun);
          vec3 lake=base*(.52+.53*r.r+.36*m.r)+sun*(.19+glow*3.8)*vec3(.92,.37,.066);
          lake += vec3(.73,.47,.35)*pow(glow,4.);
          gl_FragColor=vec4(lake,1.);
          #include <colorspace_fragment>
        }`,
    }),
  )
  water.position.y = bench - 1.34
  root.add(water)
  return (time: number) => {
    water.material.uniforms.t.value = time
  }
}
