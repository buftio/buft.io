import * as THREE from 'three'
import {
  Channels,
  atX,
  atZ,
  bed,
  width,
  height,
  span,
  length,
  pools,
  spring,
} from './channels'
import { dice } from '../sculpt'

export function grain() {
  const next = dice(8843)
  const data = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < data.length; i++) data[i] = next() * 256
  const map = new THREE.DataTexture(data, 256, 256)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.generateMipmaps = true
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}

const slate = /* glsl */ `
  varying vec2 stone;
  varying vec4 cut;
  varying float t;
  uniform sampler2D mineral;
  uniform vec3 basins[4];
  uniform vec3 ripple;
  float fleck(vec2 p) { return texture2D(mineral,p/256.).r; }
  float seam(float n,float w){ return 1.-smoothstep(w,w+max(.004,fwidth(n)),abs(n)); }
  float rim(vec2 p) {
    vec2 ax=abs(p);
    return min(min(${(span / 2).toFixed(3)}-ax.x,${(length / 2).toFixed(3)}-ax.y),2.96-.5822*(ax.x+ax.y));
  }
`

const finish = /* glsl */ `
  vec2 p=stone;
  vec2 rock=mat2(.88,-.48,.48,.88)*p;
  float flecks=fleck(rock*117.);
  float fine=fleck(rock*43.);
  float silt=fleck(rock*13.);
  float vein=fleck(rock*vec2(2.4,6.3)+silt*.51);
  float grain=fleck(rock*vec2(.81,1.37)+vein*.41);
  float margin=rim(p)-.022*silt-.02*vein;
  if(margin<.0) discard;
  float taper=smoothstep(.01,.26,margin);
  float shade=.41+.37*grain+.28*vein+.11*silt+.132*fine+.21*flecks;
  float strata=rock.y+.93*grain+.27*vein+.063*silt+sin(.72*p.x)*.32;
  float ore=seam(sin(strata*4.3)-.88,.008)*smoothstep(.48,.94,grain)*smoothstep(.24,.8,silt);
  float edge=seam(margin,.057);
  float dark=0.;
  float lines=0.;
  float rings=0.;
  vec3 pool=basins[0];
  float nearest=10.;
  for(int k=0;k<4;k++){
    vec3 b=basins[k];
    vec2 d=p-b.xy;
    float r=length(d)-b.z;
    if(r<nearest){nearest=r;pool=b;}
    float angle=atan(d.y,d.x+.00001);
    float ticks=pow(.5+.5*cos(angle*32.),11.);
    float circle=seam(r-.11,.006)+seam(r-.15,.002);
    circle+=seam(r-.197,.024)*ticks;
    float era=smoothstep(-.08,.1,cos(angle*4.)+.4);
    circle*=mix(k==1?.96:.39,1.,cut.z);
    lines+=circle*(.38+.62*era);
    rings+=seam(r-.04,.018)*.52;
    dark+=.32*exp(-max(r,0.)*5.)+.22*seam(r-.097,.045);
  }
  float gash=cut.x;
  float wet=smoothstep(.004,.38,cut.z);
  float basin=1.-smoothstep(-.13,.1,nearest);
  float lip=smoothstep(.004,.161,gash)*(1.-smoothstep(.186,.38,gash));
  float slope=cut.w;
  vec3 slate=mix(vec3(.066,.097,.169),vec3(.201,.218,.276),clamp(.68*grain-.11*p.y+.02,0.,1.));
  slate=mix(slate,vec3(.084,.075,.12),.64*(1.-taper));
  slate*=1.-clamp(dark,0.,.75);
  vec3 engraved=vec3(.85,.438,.126);
  float bevel=seam(nearest-.089,.028)*(.48+.34*vein);
  float gilt=.5+.5*dot((p-pool.xy)/max(.001,length(p-pool.xy)),vec2(.84,.54));
  slate*=1.-.43*bevel*gilt;
  engraved*=.68+gilt*.79;
  slate+=vec3(.19,.12,.07)*ore;
  slate+=vec3(.224,.172,.147)*edge;
  slate=mix(slate,engraved,clamp(lines*.84+rings,0.,1.)*(.43+.41*flecks));
  slate=mix(slate,vec3(.067,.044,.073)+.022*vec3(fine),smoothstep(.04,.81,gash));
  vec3 walls=vec3(.24,.17,.11)*max(slope,0.)+lip*vec3(.235,.156,.108);
  slate+=walls*(1.-wet*.59);
  slate*=1.-.36*max(-slope,0.);
  float flow=cut.y/max(.003,cut.z);
  vec2 run=vec2(p.x+flow*.4,p.y*.86+flow*.2-t*.53);
  vec3 foam=texture2D(mineral,run*.036).rgb;
  float wave=sin((flow-t*.99)*14.5+foam.r*.91);
  float shoal=1.-smoothstep(.53,.97,gash);
  float inward=length(p-pool.xy);
  float wind=.5+.5*sin((inward-t*.26)*26.+foam.g*1.7);
  float trough=mix(wave*.5+.5,wind,basin);
  float ring=length(p-ripple.xy);
  float age=clamp(t-ripple.z,0.,1.5);
  float pulse=seam(ring-.88*age,.018)*(1.-smoothstep(.0,1.32,age));
  float light=pow(trough,8.)*smoothstep(.34,.79,foam.b);
  float ledge=1.-smoothstep(.57,.94,gash);
  float fleck=seam(sin(flow*12.7-t*6.3+foam.b*3.2)+sin(dot(p,vec2(7.,-11.))+foam.g*2.7-t*2.),.038);
  float caustic=fleck*(.08+.34*trough+.16*foam.g);
  vec3 blue=mix(vec3(.003,.071,.176),vec3(.031,.584,.593),.127+.23*foam.b+.48*trough);
  blue=mix(blue,vec3(.41,.904,.819),min(1.,.53*shoal+light+.8*pulse));
  blue+=vec3(.76,.96,.764)*caustic*(.19+.51*ledge);
  blue+=vec3(.91,.69,.32)*smoothstep(.918,.995,foam.g);
  blue=mix(blue,vec3(.659,1.,.94),.46*ledge*(.28+.7*trough));
  float depth=smoothstep(.347,.698,gash);
  float stream=depth*wet;
  float glint=exp(-21.*length(p-vec2(-.37,-1.57+.137*sin(3.*t))));
  blue+=vec3(.78,.99,.83)*glint;
  diffuseColor.rgb=mix(slate*shade,.33*blue,stream);
  totalEmissiveRadiance=blue*stream*(.68+.25*trough);
  totalEmissiveRadiance+=vec3(.038,.192,.233)*wet*4.*depth*(1.-depth)*(.43+trough);
  totalEmissiveRadiance+=vec3(.146,.059,.012)*(lines+.67*rings)*(1.-depth)*(.51+.76*gilt);
  totalEmissiveRadiance+=vec3(.212,.127,.051)*bevel*(1.-gilt)*(1.-depth);
  totalEmissiveRadiance+=vec3(.036,.161,.18)*wet*seam(gash-.356,.093)*(.27+.71*foam.r);
  float flash=sin(t*2.+p.x*2.);
  float warmth=exp(-3.*distance(p,vec2(-2.69,-1.38)))+exp(-3.*distance(p,vec2(2.86,.83)));
  totalEmissiveRadiance+=vec3(.648,.192,.036)*warmth*(.89+.071*flash);
  totalEmissiveRadiance+=vec3(.17,.057,.015)*warmth*(.094+.99*silt);
  totalEmissiveRadiance+=vec3(.18,.496,.51)*glint*(1.-depth);
  totalEmissiveRadiance+=vec3(.17,.055,.013)*max(0.,lines)*exp(-3.*abs(distance(p,basins[1].xy)-.67));
`

export function tablet(
  root: THREE.Group,
  channels: Channels,
  noise: THREE.Texture,
) {
  const geometry = new THREE.PlaneGeometry(span, length, width - 1, height - 1)
  geometry.rotateX(-Math.PI / 2)
  const pos = geometry.getAttribute('position')
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, atX(i), bed(atZ(i)), atZ(i))
  geometry.computeVertexNormals()
  const state = new THREE.BufferAttribute(
    new Float32Array(pos.count * 4),
    4,
  ).setUsage(THREE.DynamicDrawUsage)
  // Keep the channel banks smooth across triangles at every pixel density.
  function profile() {
    const grid = channels.surface
    const row = width * 3
    for (let i = 0, k = 0; i < pos.count; i++, k += 3) {
      const dx = (grid[k - 3] ?? 0) - (grid[k + 3] ?? 0)
      const dz = (grid[k - row] ?? 0) - (grid[k + row] ?? 0)
      state.setXYZW(
        i,
        grid[k],
        grid[k + 1],
        grid[k + 2],
        1.43 * (0.81 * dx + 0.59 * dz),
      )
    }
    state.needsUpdate = true
  }
  profile()
  geometry.setAttribute('channel', state)
  const clock = { value: 0 }
  const ripple = { value: new THREE.Vector3(0, 0, -10) }
  const material = new THREE.MeshLambertMaterial()
  material.onBeforeCompile = (shader) => {
    shader.uniforms.clock = clock
    shader.uniforms.ripple = ripple
    shader.uniforms.mineral = { value: noise }
    shader.uniforms.basins = {
      value: [spring, ...pools].map(
        (b) => new THREE.Vector3(b.x, b.z, b.radius),
      ),
    }
    shader.vertexShader =
      /* glsl */ `
      attribute vec4 channel;
      uniform float clock;
      varying vec4 cut;
      varying vec2 stone;
      varying float t;
    ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        /* glsl */ `
      float wet=smoothstep(-.04,.14,clock-channel.z);
      vec3 transformed=position;
      transformed.y-=mix(.125*channel.x,min(.125*channel.x,.042),wet);
      // Interpolate travel only between wet samples along the bank.
      cut=vec4(channel.x,channel.y*wet,wet,channel.w);
      stone=position.xz;
      t=clock;
    `,
      )
    shader.fragmentShader =
      slate + shader.fragmentShader.replace('#include <color_fragment>', finish)
  }
  const mesh = new THREE.Mesh(geometry, material)
  mesh.receiveShadow = true
  root.add(mesh)
  let version = channels.version
  return {
    wave(x: number, z: number, now: number) {
      ripple.value.set(x, z, now)
    },
    update(now: number) {
      clock.value = now
      if (version === channels.version) return
      profile()
      version = channels.version
    },
  }
}
