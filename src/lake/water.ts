import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGFormat,
} from 'three'

// A small, seamless field of slopes. Mipmaps calm the ripples toward the shore.
function slopes() {
  const size = 128
  let seed = 1729
  const height = Float32Array.from({ length: size * size }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  })
  const h = (x: number, y: number) =>
    height[((y + size) % size) * size + ((x + size) % size)]
  const data = new Uint8Array(size * size * 2)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = 2 * (y * size + x)
      const a = h(x + 1, y + 1) - h(x - 1, y - 1)
      const b = h(x + 1, y - 1) - h(x - 1, y + 1)
      data[i] = 128 + 31 * (a + b + 2 * (h(x + 1, y) - h(x - 1, y)))
      data[i + 1] = 128 + 31 * (a - b + 2 * (h(x, y + 1) - h(x, y - 1)))
    }
  }
  const map = new DataTexture(data, size, size, RGFormat)
  map.wrapS = map.wrapT = RepeatWrapping
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

export const windMap = slopes()

export const waterMotion = `
  uniform sampler2D windMap;
  float capillary(vec2 p, vec2 wind, float t) {
    return texture2D(windMap,p*.196 + .008*wind + t*vec2(.012,-.007)).r-.5;
  }

  float waveAt(vec2 p, float time) {
    return sin(dot(p,vec2(6.,-12.)) + time*1.5 + sin(p.x*4.))
         + .5*sin(dot(p,vec2(14.,7.)) - time);
  }

  vec2 windSlopeAt(vec2 p, float t) {
    vec2 wind = texture2D(windMap, p*.003 + vec2(.57,.31) - t*vec2(.0011,.0004)).rg - .5;
    vec2 a = texture2D(windMap, p*.048 + wind*.033 - t*vec2(.005,.003)).rg - .5;
    vec2 b = texture2D(windMap, p*.137 + a*.012 + t*vec2(-.004,.008)).rg - .5;
    return (a*3.1+b*2.4)*(.42+.87*smoothstep(-.15,.14,wind.x));
  }

  vec2 windAt(vec2 p, float t) {
    vec2 slope = windSlopeAt(p,t);
    return (viewMatrix * vec4(slope.x,0.,slope.y,0.)).xz;
  }
`
