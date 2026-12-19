import * as THREE from 'three'
import { Sculpt, dice, tau, type V } from '../sculpt'
import { clamp } from './channels'
import { waterLevel } from './shoreline'

const places: V[] = [
  [-4.36, 1.42, -2.65],
  [4.67, 1.91, 0.433],
  [-5.54, 1.04, -0.97],
  [5.67, 1.39, 1.89],
  [-3.21, 1.92, -6.11],
  [0.89, 1.72, -6.18],
  [-0.37, 1.41, -8.66],
  [1.41, 2.08, 5.4],
  [-2.46, 1.04, 5.697],
  [-4.93, 0.89, 2.37],
  [5.32, 0.627, -2.29],
  [-1.43, 1.07, -5.51],
  [6.21, 1.04, -2.04],
  [-0.87, 1.11, 6.28],
  [-7.36, 2.11, -3.14],
]

export function skyLights(parent: THREE.Group) {
  const count = places.length
  const shade = new Sculpt()
  for (let i = 0; i < 7; i++) {
    const t = i / 6
    const r = 0.112 + 0.038 * Math.sin(Math.PI * t)
    shade.pillar(
      [
        '#df4814',
        '#ff6215',
        '#ff8e26',
        '#ffae31',
        '#ffd059',
        '#ffe490',
        '#ffad39',
      ][i],
      [0, -0.149 + 0.051 * i, 0],
      r,
      0.055,
      10,
    )
  }
  for (let j = 0; j < 5; j++) {
    const a = (j * tau) / 5
    shade.stick(
      '#e7531a',
      [0.12 * Math.cos(a), -0.179, 0.12 * Math.sin(a)],
      [0.12 * Math.cos(a), 0.187, 0.12 * Math.sin(a)],
      0.009,
    )
  }
  shade.pillar('#842f24', [0, -0.192, 0], 0.112, 0.041, 10)
  shade.pillar('#ffca56', [0, 0.198, 0], 0.125, 0.019, 10)
  shade.pillar('#ffe2a1', [0, 0.209, 0], 0.099, 0.015, 10)
  shade.stick('#f49020', [0, -0.183, 0], [0, -0.258, 0], 0.019, 0.47)
  const source = shade.mesh(parent, 'light')
  const lanterns = new THREE.InstancedMesh(
    source.geometry,
    source.material,
    count,
  )
  parent.remove(source)
  const halo = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /*glsl*/ `
      varying vec2 v;
      varying float reflection;
      varying float wind;
      uniform float surface;
      void main(){
        reflection=step(0.5,mod(float(gl_InstanceID),2.));
        vec3 lamp=(modelMatrix*instanceMatrix[3]).xyz;
        wind=lamp.x*5.42+lamp.z*2.11;
        vec2 uv=position.xy*length(instanceMatrix[0].xyz);
        if (reflection>.5){
          // Project the mirrored lantern back onto the water, so the bank
          // hides the glint whenever it crosses that sightline.
          lamp.y=2.*surface-lamp.y;
          lamp+=transpose(mat3(viewMatrix))*vec3(uv*vec2(.97,2.66),0.);
          float reach=(cameraPosition.y-surface-.012)/(cameraPosition.y-lamp.y);
          lamp=mix(cameraPosition,lamp,reach);
        }else{
          lamp+=transpose(mat3(viewMatrix))*vec3(uv*2.56,0.);
        }
        gl_Position=projectionMatrix*viewMatrix*vec4(lamp,1.);
        v=position.xy*2.;
      }`,
      fragmentShader: /*glsl*/ `
      varying vec2 v;
      varying float reflection;
      varying float wind;
      uniform float time;
      void main(){
        float d=length(v);
        vec3 tone=vec3(1.,.34,.026)+vec3(.19,.21,.084)*exp(-d*9.);
        float fade=pow(max(0.,1.-d),3.7);
        if(reflection>.5) {
          float phase=wind+time*2.74;
          float tide=sin(v.y*38.+phase);
          float x=v.x+.12*tide+.17*sin(v.y*17.-time*1.6+wind);
          float s=.54+.33*cos(v.y*24.-phase)+.24*sin(v.y*57.+phase);
          fade=max(0.,s)*exp(-abs(x)*3.)*(1.-smoothstep(.04,1.,abs(v.y)));
          tone+=vec3(.53,.319,.107)*max(0.,s-.57);
        }
        gl_FragColor=vec4(tone,fade*.61);
      }`,
      uniforms: { time: { value: 0 }, surface: { value: waterLevel } },
    }),
    count * 2,
  )
  lanterns.frustumCulled = halo.frustumCulled = false
  parent.add(lanterns, halo)
  const pivot = new THREE.Object3D()
  return (t: number, night: number) => {
    halo.visible = lanterns.visible = night > 0.001
    if (!halo.visible) return
    halo.material.uniforms.time.value = t
    for (let i = 0; i < count; i++) {
      const [x, h, z] = places[i]
      const wind = t * 0.437 + i * 11.32
      const w = clamp((night - 0.042 * i) * 2.12)
      const rise = w * w * (3 - 2 * w)
      const size =
        (0.73 + 0.26 * Math.sin(i * 2.16) + 0.11 * Math.sin(i * 12.93)) * rise
      const y = waterLevel + 0.213 + (h + 0.109 * Math.cos(wind)) * rise
      pivot.position.set(
        x + 0.18 * Math.sin(wind * 0.64),
        y,
        z + 0.136 * Math.sin(wind),
      )
      pivot.rotation.set(
        0.084 * Math.sin(wind),
        i + 0.21 * Math.sin(wind),
        0.099 * Math.cos(wind),
      )
      pivot.scale.setScalar(Math.max(0.0001, size))
      pivot.updateMatrix()
      lanterns.setMatrixAt(i, pivot.matrix)
      halo.setMatrixAt(i * 2, pivot.matrix)
      halo.setMatrixAt(i * 2 + 1, pivot.matrix)
    }
    lanterns.instanceMatrix.needsUpdate = halo.instanceMatrix.needsUpdate = true
  }
}

export function fireflies(parent: THREE.Group) {
  const random = dice(453)
  const pts = []
  for (let i = 0; i < 147; i++) {
    const a = random() * tau,
      r = 2.81 + random() * 4.62
    pts.push(r * Math.cos(a), random() * 2.54 - 0.64, r * Math.sin(a))
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  const mat = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, blue: { value: 0 }, pixel: { value: 1 } },
    vertexShader: /*glsl*/ `
      uniform float time;
      uniform float pixel;
      uniform float blue;
      varying float alpha;
      void main(){
        float s=position.x*12.2+position.z*57.;
        float v=sin(time*.92+s);
        vec3 p=position+vec3(.16*v,.19*sin(time*.47+s),.215*cos(time*.289+s));
        alpha=(.28+.41*blue)*pow(.5+.5*sin(time*1.36+s*4.117),2.);
        vec4 point=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*point;
        gl_PointSize=pixel*(5.+1.94*cos(s))*20./-point.z;
      }`,
    fragmentShader: /*glsl*/ `
      varying float alpha;
      void main(){
        float d=length(gl_PointCoord-.5);
        float lit=1.-smoothstep(.04,.17,d);
        gl_FragColor=vec4(vec3(1.,.51,.12)+lit*vec3(.3,.29,.01),alpha*(.51*(1.-smoothstep(.05,.5,d))+lit));
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const lights = new THREE.Points(geo, mat)
  parent.add(lights)
  return (t: number, twilight: number, ratio: number) => {
    mat.uniforms.time.value = t
    mat.uniforms.blue.value = twilight
    mat.uniforms.pixel.value = ratio
  }
}
