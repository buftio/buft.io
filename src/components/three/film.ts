import {
  BufferGeometry,
  Float32BufferAttribute,
  FramebufferTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  NoBlending,
  RGBFormat,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Vector4,
  WebGLRenderTarget,
  type Scene,
  type WebGLRenderer,
} from 'three'

// In order, highlight diffusion, contrast and corner falloff. The glow takes
// its color from the scene, including the switch from sunset to moonlight.
const stocks = {
  lake: [0.39, 0.068, 0.079],
  cafe: [0.5, 0.11, 0.09],
  bench: [0.29, 0.074, 0.079],
  lab: [0.43, 0.094, 0.12],
  desk: [0.37, 0.086, 0.08],
  port: [0.49, 0.083, 0.092],
  town: [0.43, 0.082, 0.096],
  stone: [0.46, 0.086, 0.087],
  spring: [0.53, 0.097, 0.11],
} as const
export type Film = keyof typeof stocks

const vertexShader = /* glsl */ `
  varying vec2 coord;
  void main(){
    coord=position.xy*.5+.5;
    gl_Position=vec4(position.xy,0.,1.);
  }
`

// Extract lamps and speculars before reducing them. The alpha channel holds
// local brightness, independent of the light scattered by the lens.
const highlights = /* glsl */ `
  varying vec2 coord;
  uniform sampler2D frame;
  uniform vec2 pixel;
  #ifdef SKY
  uniform vec4 disc;
  vec3 shafts(){
    if (disc.w<=0. || disc.z<=0.) return vec3(0.);
    vec2 ray=coord-disc.xy;
    float r=length(ray*vec2(pixel.y/pixel.x,1.))/disc.z;
    if(r<.68 || r>4.2) return vec3(0.);
    // Only gaps in the actual silhouette can transmit light.
    vec3 beam=vec3(0.);
    for(int i=0;i<9;i++){
      vec2 uv=disc.xy+ray*((.17+.096*float(i))/r);
      if (uv.y>1. || uv.y<0. || uv.x<0. || uv.x>1.) continue;
      vec3 color=texture2D(frame,uv).rgb;
      float lit=smoothstep(.50,.89,dot(color,vec3(.29,.58,.13)));
      beam+=color*color*lit;
    }
    float haze=smoothstep(.68,1.12,r)*(1.-smoothstep(1.12,4.2,r));
    return beam*(.117*disc.w*haze);
  }
  #endif
  vec4 collect(vec2 uv){
    vec3 rgb=texture2D(frame,uv).rgb;
    float value=dot(rgb,vec3(.25,.63,.12));
    float peak=max(max(rgb.r,rgb.g),rgb.b);
    float hot=smoothstep(.63,.965,mix(value,peak,.28));
    return vec4(rgb*rgb*hot,value);
  }
  void main(){
    vec2 d=pixel;
    gl_FragColor=.25*(collect(coord+d)+collect(coord-d)
                     +collect(coord+vec2(d.x,-d.y))+collect(coord+vec2(-d.x,d.y)));
    #ifdef SKY
    gl_FragColor.rgb+=shafts();
    #endif
  }
`

const print = /* glsl */ `
  varying vec2 coord;
  uniform sampler2D frame;
  uniform sampler2D lights;
  uniform vec3 response;
  uniform float level;
  uniform vec2 pixel;

  void main(){
    vec4 source=texture2D(frame,coord);
    vec3 base=clamp(source.rgb/max(.001,source.a),0.,1.);
    vec4 local=textureLod(lights,coord,level);
    vec2 dx=vec2(1.,.18)*pixel*exp2(level+3.35);
    vec2 dy=vec2(-.18,1.)*pixel*exp2(level+3.35);
    vec3 wide=.25*(textureLod(lights,coord+dx,level+1.53).rgb+
                   textureLod(lights,coord-dx,level+1.53).rgb+
                   textureLod(lights,coord+dy,level+1.53).rgb+
                   textureLod(lights,coord-dy,level+1.53).rgb);
    vec3 veil=mix(local.rgb,wide,.61)*response.x;
    float value=dot(base,vec3(.25,.63,.12));
    float detail=clamp(value*source.a-local.a,-.24,.24);
    vec3 curve=base*(1.-base);
    vec3 ink=base+response.y*curve*(3.*base-1.5);
    ink+=response.y*detail*1.18;
    vec3 shade=mix(vec3(-.37,-.074,.36),vec3(.53,.21,-.26),smoothstep(.13,.78,value));
    ink+=response.y*shade*(.15+2.1*curve);
    vec2 p=2.*coord-1.;
    ink*=1.-response.z*smoothstep(.29,1.89,dot(p,p));
    float paper=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    ink+=paper*.006;
    // Additive bulbs can carry more light than their opacity.
    vec3 emission=max(source.rgb-source.a,vec3(0.));
    vec3 rgb=clamp(ink,0.,1.)*source.a+emission;
    float glow=max(max(veil.r,veil.g),veil.b);
    gl_FragColor=vec4(rgb+veil*(1.-rgb),source.a+glow*(1.-source.a));
  }
`

export function attachFilm(
  scene: Scene,
  renderer: WebGLRenderer,
  film: Film,
  sun?: Vector4,
) {
  const previous = scene.onAfterRender
  const buffer = new FramebufferTexture(1, 1)
  const gl = renderer.getContext()
  // An opaque WebGL canvas has an RGB framebuffer. WebGL rejects a copy
  // from that buffer into a texture which expects an alpha channel.
  if (gl.getContextAttributes()?.alpha === false) {
    buffer.format = RGBFormat
    buffer.internalFormat = 'RGB8'
  }
  buffer.magFilter = buffer.minFilter = LinearFilter
  const blur = new WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    minFilter: LinearMipmapLinearFilter,
  })
  const uniforms = {
    disc: { value: sun },
    frame: { value: buffer },
    lights: { value: blur.texture },
    pixel: { value: new Vector2() },
    response: { value: new Vector3(...stocks[film]) },
    level: { value: 1 },
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
  )
  function screen(fragmentShader: string) {
    const material = new ShaderMaterial({
      uniforms,
      defines: sun && fragmentShader === highlights ? { SKY: 1 } : {},
      vertexShader,
      fragmentShader,
      blending: NoBlending,
      toneMapped: false,
      depthTest: false,
      depthWrite: false,
    })
    const screen = new Mesh(geometry, material)
    screen.frustumCulled = false
    screen.layers.enableAll()
    return screen
  }
  const glow = screen(highlights)
  const finish = screen(print)
  function resize(width: number, height: number) {
    buffer.dispose()
    buffer.image = { width, height }
    buffer.needsUpdate = true
    blur.setSize(Math.ceil(width / 4), Math.ceil(height / 4))
    uniforms.pixel.value.set(1 / width, 1 / height)
    uniforms.level.value = Math.max(
      0.5,
      Math.log2(Math.min(width, height) / 380),
    )
  }

  // Work on the resolved canvas. The three-dimensional view keeps its native
  // antialiasing. Reflections, magnifier and shadow passes never see the filter.
  scene.onAfterRender = function (...args) {
    previous.apply(this, args)
    if (args[0] !== renderer || renderer.getRenderTarget()) return
    const camera = args[2]
    const { drawingBufferWidth: width, drawingBufferHeight: height } = gl
    if (
      width < 2 ||
      height < 2 ||
      // Bound the extra full-size copy at 4K, even on high-DPI displays.
      width * height > 4096 * 2160 ||
      Math.max(width, height) > renderer.capabilities.maxTextureSize
    ) {
      if (buffer.image.width !== 1) resize(1, 1)
      return
    }
    if (width !== buffer.image.width || height !== buffer.image.height)
      resize(width, height)
    const clear = renderer.autoClear,
      reset = renderer.info.autoReset
    renderer.autoClear = false
    renderer.info.autoReset = false
    try {
      // When a scene has no textures, the frame can still be bound on unit 0
      // with the glow on the active unit. A cached bind won't switch it back.
      renderer.state.activeTexture(gl.TEXTURE0)
      renderer.copyFramebufferToTexture(buffer)
      // Three builds mipmaps on both allocation and draw. Only the drawn
      // highlights have any light to scatter, including after a context reset.
      blur.texture.generateMipmaps = false
      renderer.setRenderTarget(blur)
      blur.texture.generateMipmaps = true
      renderer.render(glow, camera)
      renderer.setRenderTarget(null)
      renderer.render(finish, camera)
    } finally {
      if (renderer.getRenderTarget()) renderer.setRenderTarget(null)
      renderer.autoClear = clear
      renderer.info.autoReset = reset
    }
  }
  return () => {
    scene.onAfterRender = previous
    geometry.dispose()
    glow.material.dispose()
    finish.material.dispose()
    buffer.dispose()
    blur.dispose()
  }
}
