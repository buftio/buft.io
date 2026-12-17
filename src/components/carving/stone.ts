import * as THREE from 'three'
import { chunks } from './field'
import type { Motion } from './table'
import type { Block } from './block'
import { Surface } from './surface'
import { offcut } from './offcut'
import { unit, type Pose } from './pose'
import { contact } from './contact'

const materialCode = /* glsl */ `
  // Keep the mineral seams in the block as new faces are exposed.
  vec3 b=localStone;
  vec3 g=abs(b)-vec3(56.05);
  float margin = 3.7 - length(max(g,0.)) - min(0.,max(g.x,max(g.y,g.z)));
  float inside = smoothstep(.12,1.51,margin);
  float depth = 1.-exp(-max(0.,margin)*.134);
  vec3 block=b*.038;
  vec2 p = vec2(dot(block,vec3(.86,.41,.51)),dot(block,vec3(-.51,.44,.81)));
  vec2 grains=vec2(block.x+block.z*.23,block.y+block.z*.78);
  vec3 sand = stone(grains*119.);
  vec3 mineral = stone(vec2(block.z+.73*block.y,block.y-.51*block.x)*vec2(7.6,3.8));
  vec3 flecks = stone(p*49.);
  vec3 cloud = .72*stone(p*vec2(1.23,2.16)) + .28*mineral;
  vec3 quartz = stone(p*vec2(2.18,7.13) + cloud.gb * .84);
  vec3 marble = stone(p*vec2(.56,1.21) + quartz.r*.17 + cloud.bg*.33);
  vec3 grit = stone(p*vec2(7.1,18.7));
  float layer = dot(block,vec3(.226,.67,.49)) + 1.08*marble.g + .34*cloud.r+.052*mineral.r
             + .09*quartz.b + .024*grit.g + .14*sin(block.x*2.15);
  float band = .5+.5*cos(layer*6.87);
  float silk = seam(sin(layer*3.43)-.64,.006) * smoothstep(.47,.87,cloud.b);
  float thread = seam(cos(layer*6.87+.76*cloud.b)-.95,.006)*smoothstep(.32,.88,marble.b);
  float bronze = seam(sin(p.y*1.6 + 2.56*marble.g + .07*grit.b + quartz.b*.22), .012)
                * smoothstep(.5,.81,cloud.r);
  float grainOre = step(.86,sand.r)*step(.67,flecks.g)*marble.b;
  float rough = .04*grit.b+.07*sand.r+.042*flecks.g;
  float hue=clamp(.052+.44*marble.r+.17*quartz.r+.25*cloud.b+.16*band+rough,0.,1.);
  vec3 base=mix(vec3(.007,.028,.044),vec3(.169,.367,.335),hue);
  float salt=smoothstep(.76,.94,marble.g)*(.13+.44*band+.24*quartz.g);
  base=mix(base,vec3(.42,.59,.48),salt);
  base+=vec3(.17,.26,.247)*(.61*silk+.42*thread);
  base*=1.+1.36*(rough-.076);
  vec3 chalk = mix(vec3(.36,.54,.435),vec3(.074,.192,.211),depth);
  chalk *= .74+.23*flecks.b+.21*grit.r;
  vec3 fresh = mix(base, chalk,inside*.81);
  fresh*=1.-.27*depth;
  fresh*=.903+.193*mineral.g;
  fresh+=vec3(.68,.307,.083)*(bronze+grainOre*.49);
  vec3 toLamp=modelLamp-worldStone;
  fresh+=vec3(.527,.192,.042)*exp(-.15*dot(toLamp,toLamp))*lantern;
  float lip=seam(margin-.345,.18)*smoothstep(.058,.29,margin);
  fresh+=vec3(.22,.214,.12)*lip;
  diffuseColor.rgb=fresh;
`

function jade(noise: THREE.Texture, lamp: THREE.Vector3) {
  const mat = new THREE.MeshStandardMaterial({
    roughness: 0.61,
    metalness: 0.046,
    side: THREE.FrontSide,
  })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.ore = { value: noise }
    shader.uniforms.lightSource = { value: lamp }
    const varying = 'varying vec3 localStone; varying vec3 worldStone;\n'
    shader.vertexShader =
      varying +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n localStone=position;worldStone=(modelMatrix*vec4(position,1.)).xyz;',
      )
    shader.fragmentShader =
      varying +
      /*glsl*/ `
      uniform sampler2D ore;
      uniform vec3 lightSource;
      vec3 stone(vec2 p){return texture2D(ore,p/256.).rgb;}
      float seam(float x,float w){return 1.-smoothstep(w,w+max(.002,fwidth(x)),abs(x));}
    ` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          'vec3 modelLamp=vec3(lightSource.x,.74,lightSource.y); float lantern=lightSource.z;\n' +
            materialCode,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n roughnessFactor=clamp(.51+rough+.263*inside-.27*bronze,.32,.96);',
        )
  }
  return mat
}

function batch(material: THREE.Material, id: number) {
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material)
  mesh.name = 'stone-tile-' + id
  mesh.frustumCulled = false
  mesh.castShadow = mesh.receiveShadow = true
  mesh.layers.enable(1)
  let points: Float32Array = new Float32Array(0)
  function update(surface: Surface) {
    if (!surface.length) points = new Float32Array(0)
    const { positions, normals, indices, length, vertices } = surface
    mesh.visible = length > 0
    if (!length) {
      mesh.geometry.setDrawRange(0, 0)
      return
    }
    if (
      !mesh.geometry.index ||
      mesh.geometry.index.count < length ||
      mesh.geometry.getAttribute('position').count < vertices
    ) {
      mesh.geometry.dispose()
      const size = Math.ceil(vertices * 1.3)
      const shape = (mesh.geometry = new THREE.BufferGeometry())
      for (const attr of ['position', 'normal']) {
        shape.setAttribute(
          attr,
          new THREE.BufferAttribute(new Float32Array(size * 3), 3).setUsage(
            THREE.DynamicDrawUsage,
          ),
        )
      }
      shape.setIndex(
        new THREE.BufferAttribute(
          new Uint16Array(Math.ceil(length * 1.32)),
          1,
        ).setUsage(THREE.DynamicDrawUsage),
      )
    }
    const geometry = mesh.geometry
    const pos = geometry.getAttribute('position') as THREE.BufferAttribute
    const norm = geometry.getAttribute('normal') as THREE.BufferAttribute
    const ix = geometry.index!
    pos.set(positions.subarray(0, vertices * 3))
    points = (pos.array as Float32Array).subarray(0, vertices * 3)
    norm.set(normals.subarray(0, vertices * 3))
    ix.set(indices.subarray(0, length))
    pos.needsUpdate = norm.needsUpdate = ix.needsUpdate = true
    geometry.setDrawRange(0, length)
  }
  return { mesh, update, vertices: () => points }
}

export function soapstone(
  root: THREE.Group,
  block: Block,
  pose: Pose,
  noise: THREE.Texture,
  lamp: THREE.Vector3,
) {
  const group = new THREE.Group()
  group.name = 'soapstone'
  group.scale.setScalar(unit)
  const material = jade(noise, lamp)
  const parts = Array.from({ length: chunks }, (_, id) => batch(material, id))
  const builder = new Surface()
  group.add(...parts.map((p) => p.mesh))
  root.add(group)
  for (const [id] of parts.entries()) block.dirty.add(id)
  const seat = contact(root, pose)
  let last = -1,
    snap = 0,
    start = -1
  const from = new THREE.Quaternion()
  function update(frame?: Motion) {
    if (frame && frame.snap !== snap) {
      from.copy(group.quaternion)
      start = frame.t
      snap = frame.snap
    }
    if (frame?.moving || frame?.pointer || frame?.still) start = -1
    const age = (frame?.t ?? 0) - start
    const changed =
      last !== pose.version ||
      block.dirty.size > 0 ||
      !group.quaternion.equals(pose.rotation)
    if (age < 0.266)
      group.quaternion.slerpQuaternions(
        from,
        pose.rotation,
        THREE.MathUtils.smootherstep(age, 0, 0.266),
      )
    else group.quaternion.copy(pose.rotation)
    for (const id of block.dirty)
      parts[id].update(builder.build(block.field, id))
    if (changed) seat.update(group, parts)
    block.dirty.clear()
    last = pose.version
    return changed
  }
  update()
  const debris = offcut(root, block, pose, builder, material)
  return {
    update,
    drop: debris.drop,
    fall: debris.update,
    dispose: seat.dispose,
  }
}
