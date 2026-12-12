const capacity = 48
const speed = 1.74
const lifetime = 2.8
const range = speed * lifetime

export class Ripples {
  // Each vec4 holds the impact's world x/z, expanding radius and amplitude.
  readonly waves = new Float32Array(capacity * 4)
  count = 0

  add(x: number, z: number) {
    if (this.count === capacity) return
    const i = 4 * this.count++
    this.waves[i] = x
    this.waves[i + 1] = z
    this.waves[i + 2] = 0
    this.waves[i + 3] = 0
  }

  advance(seconds: number) {
    const waves = this.waves
    let live = 0
    for (let i = 0; i < this.count * 4; i += 4) {
      const radius = waves[i + 2] + speed * seconds
      if (radius >= range) continue
      // Circular spreading conserves energy along the widening wavefront.
      const amplitude = Math.min(1, radius / 0.14) / Math.sqrt(1 + 2 * radius)
      const fade = Math.min(1, (range - radius) / 1.5)
      waves[live++] = waves[i]
      waves[live++] = waves[i + 1]
      waves[live++] = radius
      waves[live++] = amplitude * fade * fade * (3 - 2 * fade)
    }
    this.count = live / 4
  }

  sync(uniforms: Record<string, { value: unknown; needsUpdate?: boolean }>) {
    uniforms.rippleCount.value = this.count
    uniforms.ripples.needsUpdate = this.count > 0
  }

  uniforms() {
    return {
      ripples: { value: this.waves },
      rippleCount: { value: 0 },
    }
  }
}

export const rippleMotion = `
  uniform int rippleCount;
  uniform vec4 ripples[${capacity}];

  // Superpose signed heights and slopes before shading the surface.
  vec3 rippleAt(vec2 p) {
    vec3 field = vec3(0.);
    for (int i = 0; i < rippleCount; i++) {
      vec4 wave = ripples[i];
      vec2 radial = p - wave.xy;
      float r = length(radial);
      float d = r - wave.z;
      if (d < -1.25 || d > .26) continue;
      float k = d < 0. ? 3.8 : 85.;
      float envelope = exp(-k*d*d) * wave.w;
      float phase = 17. * d;
      float height = envelope * cos(phase);
      float slope = -envelope * sin(phase) - (2.*k/17.) * d * height;
      field += vec3(height, slope * radial / max(r,.05));
    }
    return field * inversesqrt(1. + .55 * dot(field,field));
  }
`
