import * as THREE from 'three'
import { fog } from './war/fog'

import { GLASS } from './slide-data'

const LIGHT = new THREE.Vector3(-0.5, 0.8, 1).normalize()

const FEATHER = 1800

export function makeRelief(width: number, height: number) {
  const target = new THREE.WebGLRenderTarget(1, 1, {
    colorSpace: THREE.SRGBColorSpace,
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
  })
  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...fog,
      uGlass: { value: new THREE.Color(GLASS) },
      uMap: { value: target.texture },
      uTexel: { value: new THREE.Vector2(1, 1) },
      uPx: { value: 1 },
      uTop: { value: 10 },
      uLight: { value: LIGHT },
      uView: { value: new THREE.Vector4() },
      uSlide: { value: new THREE.Vector2(width, height) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform sampler2D uFog;
      uniform float uFogOn;
      uniform vec2 uFogSize;
      uniform vec2 uTexel;
      uniform float uPx;
      uniform float uTop;
      uniform vec3 uLight;
      uniform vec4 uView;
      uniform vec2 uSlide;
      uniform vec3 uGlass;
      varying vec2 vUv;

      float lum(vec3 s) {
        return dot(s, vec3(0.299, 0.587, 0.114));
      }

      float height(vec2 uv, float lod) {
        vec3 s = sqrt(textureLod(uMap, uv, lod).rgb);
        float pink = smoothstep(0.18, 0.42, s.r - s.g) * smoothstep(0.55, 0.85, s.r);
        return max(0.0, 0.78 - lum(s)) * 1.3 + 0.4 * pink;
      }

      float lodOf(float size) {
        return log2(size * uPx);
      }

      float fade(float lod) {
        return smoothstep(-0.5, 1.0, lod) * (1.0 - smoothstep(uTop - 1.5, uTop, lod));
      }

      vec2 slope(float size) {
        float level = lodOf(size);
        float weight = fade(level);
        if (weight == 0.0) return vec2(0.0);
        float lod = max(0.0, level - 1.0);
        vec2 d = uTexel * exp2(lod);
        return vec2(
          height(vUv + vec2(d.x, 0.0), lod) - height(vUv - vec2(d.x, 0.0), lod),
          height(vUv + vec2(0.0, d.y), lod) - height(vUv - vec2(0.0, d.y), lod)
        ) * weight;
      }

      vec3 relief(vec3 base) {
        vec3 broad = textureLod(uMap, vUv, max(0.0, lodOf(900.0))).rgb;
        float fat = smoothstep(0.68, 0.8, lum(sqrt(broad)));
        float flip = mix(1.0, -0.8, fat);
        vec2 fine = 0.35 * slope(8.0) + 0.8 * slope(30.0) + 0.7 * slope(120.0);
        vec2 mid = 0.9 * slope(400.0);
        vec2 wide = 1.1 * slope(1500.0) + 1.3 * slope(5000.0);
        vec2 g = fine * flip + mid + wide;
        vec3 n = normalize(vec3(-g * 1.5, 1.0));
        float lit = dot(n, uLight) / uLight.z - 1.0;
        float brightness = lum(sqrt(base));
        float white = smoothstep(0.62, 0.78, brightness);
        float shade = 1.0 + (lit > 0.0 ? (0.35 + 0.3 * brightness) * lit : 0.6 * mix(1.0, 0.55, white) * lit);
        float shadowWeight = fade(lodOf(700.0));
        if (shadowWeight > 0.0) {
          float wl = max(0.0, lodOf(260.0));
          vec2 toward = uLight.xy * uTexel * exp2(wl);
          float here = height(vUv, wl);
          float shadow = max(
            max(height(vUv + toward * 1.5, wl), height(vUv + toward * 3.0, wl)),
            height(vUv + toward * 4.5, wl)
          ) - here;
          float pale = smoothstep(0.5, 0.85, brightness);
          shade *= 1.0 - 0.18 * smoothstep(0.04, 0.4, shadow) * shadowWeight * pale;
        }
        shade = clamp(shade, mix(0.7, 0.93, white), 1.14);
        vec3 tint = mix(vec3(0.95, 0.93, 1.0), vec3(1.0), smoothstep(0.75, 1.0, shade));
        return base * shade * tint;
      }

      void main() {
        vec2 world = mix(uView.xy,uView.zw,vUv);
        vec2 inset = min(world, uSlide - world);
        float edge = min(inset.x, inset.y);
        vec3 color = uGlass;
        if (edge > 0.0) {
          vec3 base = textureLod(uMap, vUv, 0.0).rgb;
          color = mix(uGlass, relief(base), smoothstep(0., ${FEATHER}.0, edge));
        }
        if (uFogOn > 0.0) {
          vec2 light = texture2D(uFog,world/uFogSize).rg;
          float sight = smoothstep(.08,.85,max(light.x,light.y));
          vec3 shade = mix(vec3(.095,.052,.14),vec3(.60,.50,.70),sqrt(lum(color)));
          color = mix(color,shade,uFogOn*(1.-sight)*.82);
          float line = min(.05, .002 / uPx);
          float rim = 1. - smoothstep(line, line + fwidth(light.x) + .005, abs(light.x-.5));
          color = mix(color,vec3(.96,.59,.15),uFogOn*rim*.8);
          color += uFogOn*vec3(.20,.12,.01)*smoothstep(.12,.48,light.x)*(1.-smoothstep(.52,.89,light.x));
        }
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    toneMapped: false,
  })
  return { target, material }
}

export function fitRelief(
  relief: ReturnType<typeof makeRelief>,
  width: number,
  height: number,
  px: number,
  left: number,
  bottom: number,
  right: number,
  top: number,
) {
  const { target, material } = relief
  if (target.width !== width || target.height !== height)
    target.setSize(width, height)
  material.uniforms.uTexel.value.set(1 / width, 1 / height)
  material.uniforms.uPx.value = px
  material.uniforms.uTop.value = Math.log2(Math.max(width, height))
  material.uniforms.uView.value.set(left, bottom, right, top)
}
