import * as THREE from 'three'
import { shoreline, waterLevel } from './shoreline'

const water = /*glsl*/ `
  varying vec3 location;
  varying vec4 screen;
  uniform sampler2D grain;
  uniform sampler2D bank;
  uniform sampler2D echo;
  uniform float time;
  uniform float dawn;
  uniform float spill;
  void main() {
    vec2 p=location.xz;
    float t=time*.119;
    float far=1.-smoothstep(-14.,1.4,p.y);
    vec2 s=vec2(p.x*.62,p.y*3.4);
    vec4 r=texture2D(grain,(s*5.1+vec2(0.,t*4.))/256.);
    vec4 l=texture2D(grain,(s*1.68+vec2(t*2.,-t*1.9))/256.);
    vec4 h=texture2D(grain,(p*.78-vec2(0.,t))/256.);
    float m=.63*r.r+.37*l.g;
    vec2 pattern=screen.xy/screen.w*.5+.5;
    vec2 jitter=vec2(r.r-.5,l.g-.5)*vec2(.013,.021)+(h.gb-.5)*.009;
    vec2 image=vec2(1.-pattern.x,pattern.y)+jitter;
    vec4 shade=texture2D(echo,image);
    vec2 drift=vec2(.003*r.g,.019+.024*l.b);
    vec3 flare=max(texture2D(echo,image+drift).rgb,texture2D(echo,image-drift).rgb);
    vec4 reach=texture2D(bank,.5+p/24.+jitter*.127)*(1.-smoothstep(10.7,11.92,max(abs(p.x),abs(p.y))));
    vec3 col=mix(vec3(.013,.009,.029),vec3(.27,.056,.054),far);
    col=mix(col,vec3(.021,.068,.097),h.g*.38+.13);
    col*=.64+.55*r.r+.25*l.g+.13*l.r;
    float a=abs(p.x+3.33+.163*p.y+1.1*(h.g-.5));
    float glow=exp(-a/(1.01+far*.84))*far;
    float band=1.-smoothstep(.0,2.39,a);
    float strip=smoothstep(.72,.951,m+band*.097);
    float path=pow(l.r,5.)*smoothstep(.62,.92,m);
    col+=vec3(1.1,.17,.027)*glow*(.32+.68*m);
    col+=vec3(1.84,.91,.234)*strip*glow;
    col+=vec3(.71,.37,.15)*path*(.16+.51*far);
    vec3 moon=mix(vec3(.006,.013,.041),vec3(.086,.076,.153),far);
    moon+=glow*(.16+.67*strip)*vec3(.34,.47,.92);
    col=mix(col,moon*(.74+.36*l.g+.27*r.r),dawn);
    col*=1.-.77*reach.r;
    col=mix(col,shade.rgb*mix(vec3(.65,.59,.75),vec3(.39,.35,.59),dawn)+vec3(.009,.006,.019),shade.a*.67);
    float amber=smoothstep(.47,.99,.68*flare.r+.32*flare.g);
    col+=vec3(1.,.39,.076)*amber*(.032+.29*smoothstep(.36,.83,m))*(1.-reach.r);
    col+=shade.rgb*smoothstep(.68,.97,shade.r)*shade.a*(.06+.39*smoothstep(.35,.84,m));
    col+=reach.g*mix(vec3(.31,.213,.153),vec3(.112,.246,.411),dawn)*(.26+.79*l.g);
    col+=reach.r*(.13+.38*m)*vec3(.001,.013,.031);
    float ring=fract(1.87*distance(p,vec2(-4.23,1.18))-.76*time);
    float near=1.-smoothstep(.21,1.17,distance(p,vec2(-4.23,1.18)));
    col+=near*spill*vec3(.078,.297,.341)*(.17+.64*smoothstep(.811,.97,ring)+.51*strip);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`

export function tarn(
  root: THREE.Scene,
  noise: THREE.Texture,
  glow: THREE.Texture,
) {
  const bank = shoreline(root, glow)
  const reflection = new THREE.WebGLRenderTarget(624, 624)
  const geo = new THREE.PlaneGeometry(100, 100)
  geo.rotateX(-Math.PI / 2)
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      grain: { value: noise },
      dawn: { value: 0 },
      spill: { value: 0 },
      bank: { value: bank },
      echo: { value: reflection.texture },
    },
    vertexShader: /* glsl */ `
      varying vec3 location;
      varying vec4 screen;
      void main() {
        location=(modelMatrix*vec4(position,1.)).xyz;
        screen=projectionMatrix*viewMatrix*vec4(location,1.);
        gl_Position=screen;
      }
    `,
    fragmentShader: water,
  })
  const plane = new THREE.Mesh(geo, mat)
  plane.position.y = waterLevel
  plane.renderOrder = 1
  root.add(plane)

  // The camera is still while playing. Cache the reflection at this aspect
  // ratio and break it up with the moving surface in the main pass.
  function reflect(
    renderer: THREE.WebGLRenderer,
    camera: THREE.PerspectiveCamera,
  ) {
    const mirror = camera.clone()
    const direction = camera.getWorldDirection(new THREE.Vector3())
    mirror.position.y = waterLevel * 2 - camera.position.y
    direction.y *= -1
    mirror.up.y = -1
    mirror.lookAt(direction.add(mirror.position))
    mirror.updateMatrixWorld()
    const near = new THREE.Plane(
      new THREE.Vector3(0, 1, 0),
      -waterLevel,
    ).applyMatrix4(mirror.matrixWorldInverse)
    const row = new THREE.Vector4(...near.normal.toArray(), near.constant)
    const q = new THREE.Vector4(
      Math.sign(row.x),
      Math.sign(row.y),
      1,
      1,
    ).applyMatrix4(mirror.projectionMatrixInverse)
    row.multiplyScalar(2 / q.dot(row))
    const m = mirror.projectionMatrix.elements
    m[2] = row.x
    m[6] = row.y
    m[10] = row.z + 1
    m[14] = row.w
    const background = root.background
    root.background = null
    plane.visible = false
    renderer.setClearAlpha(0)
    renderer.setRenderTarget(reflection)
    renderer.render(root, mirror)
    renderer.setRenderTarget(null)
    plane.visible = true
    root.background = background
  }
  return {
    reflect,
    update(time: number, dawn: number, spill: number) {
      mat.uniforms.time.value = time
      mat.uniforms.dawn.value = dawn
      mat.uniforms.spill.value = spill
    },
    dispose() {
      reflection.dispose()
    },
  }
}
