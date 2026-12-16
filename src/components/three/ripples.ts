const capacity = 48
const speed = 1.74
const lifetime = 2.8
const range = speed * lifetime

// Convex outline of rock.glb sliced at the lake surface in world X/Z.
const coast = [
  [-1.665, -2.099],
  [-1.581, -2.495],
  [-0.829, -3.498],
  [-0.367, -3.879],
  [0.398, -3.871],
  [1.456, -3.692],
  [1.77, -3.561],
  [1.842, -3.422],
  [2.103, -2.127],
  [1.964, -1.596],
  [1.344, -0.788],
  [0.711, -0.281],
  [0.363, -0.076],
  [-0.062, 0.036],
  [-0.476, -0.161],
  [-1.323, -0.971],
]

const faces = coast.map(([x, z], i) => {
  const [endX, endZ] = coast[(i + 1) % coast.length]
  const length = Math.hypot(endX - x, endZ - z)
  return { x, z, dx: (endX - x) / length, dz: (endZ - z) / length, length }
})

// The edges visible from a tap form a single run around a convex shoreline.
function shoreline(x: number, z: number) {
  let first = 0,
    count = 0,
    distance = Infinity
  let visible = false
  for (const [i, face] of faces.entries()) {
    const u = x - face.x,
      v = z - face.z
    const side = u * face.dz - v * face.dx
    if (side > 0) {
      if (!visible) first = i
      count++
      const along = u * face.dx + v * face.dz
      distance = Math.min(
        distance,
        Math.hypot(side, Math.max(-along, along - face.length, 0)),
      )
    }
    visible = side > 0
  }
  return [first, count, count ? distance : 0]
}

export class Ripples {
  // Each vec4 holds the impact's world x/z, expanding radius and amplitude.
  readonly waves = new Float32Array(capacity * 4)
  // First visible face, number of faces, and distance to first contact.
  private readonly contacts = new Float32Array(capacity * 3)
  private readonly energy = new Float32Array(capacity)
  count = 0
  lastTap: { x: number; z: number } | undefined

  tap(x: number, z: number) {
    if (this.count === capacity) return
    this.lastTap = { x, z }
    this.add(x, z)
  }

  // The foot of the carved arch is three quarters along the west-facing edge.
  atShrine() {
    const face = faces[14]
    let crest = 0
    for (let i = 0; i < this.count * 4; i += 4) {
      const x = this.waves[i] - face.x
      const z = this.waves[i + 1] - face.z
      if (x * face.dz <= z * face.dx) continue
      const d = face.length * 0.75
      const offset =
        this.waves[i + 2] - Math.hypot(x - d * face.dx, z - d * face.dz)
      if (offset >= 0 && offset < 1.3)
        crest = Math.max(
          crest,
          this.waves[i + 3] * Math.sin((Math.PI * offset) / 1.3),
        )
    }
    return Math.min(1, 3 * crest)
  }

  add(x: number, z: number, strength = 1) {
    if (this.count === capacity) return
    this.energy[this.count] = strength
    this.contacts.set(shoreline(x, z), this.count * 3)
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
      const strength = this.energy[i / 4]
      this.energy[live / 4] = strength
      const fade = Math.min(1, (range - radius) / 1.5)
      if (live !== i)
        this.contacts.copyWithin((3 * live) / 4, (3 * i) / 4, (3 * i) / 4 + 3)
      waves[live++] = waves[i]
      waves[live++] = waves[i + 1]
      waves[live++] = radius
      waves[live++] = strength * amplitude * fade * fade * (3 - 2 * fade)
    }
    this.count = live / 4
  }

  sync(uniforms: Record<string, { value: unknown; needsUpdate?: boolean }>) {
    uniforms.rippleCount.value = this.count
    uniforms.contacts.needsUpdate = this.count > 0
    uniforms.ripples.needsUpdate = this.count > 0
  }

  uniforms() {
    return {
      contacts: { value: this.contacts },
      ripples: { value: this.waves },
      rippleCount: { value: 0 },
    }
  }
}

const edges = faces.map(({ x, z, dx, dz }) => `vec4(${x},${z},${dx},${dz})`)

export const rippleMotion = `
  uniform int rippleCount;
  uniform vec4 ripples[${capacity}];
  uniform vec3 contacts[${capacity}];
  const int sides = ${faces.length};
  const vec4 edge[sides] = vec4[sides](${edges.join(',')});

  vec3 packet(vec2 radial, float r, vec4 wave) {
    float d = r - wave.z;
    if (d < -1.25 || d > .26) return vec3(0.);
    float k = d < 0. ? 3.8 : 85.;
    float envelope = exp(-k*d*d) * wave.w;
    float phase = 17. * d;
    float height = envelope * cos(phase);
    float slope = -envelope * sin(phase) - (2.*k/17.) * d * height;
    return vec3(height, slope * radial / max(r,.05));
  }

  vec3 impact(vec2 p, vec4 wave, vec3 contact) {
    vec2 radial = p - wave.xy;
    float r = length(radial);
    float front = wave.z + .26;
    if (r > front || contact.y == 0.) return vec3(0.);
    vec3 field = packet(radial, r, wave);
    if (front < contact.z) return field;

    float previousOvershoot = 0.;
    for (int j = 0; j < int(contact.y); j++) {
      int i = (int(contact.x) + j) % sides;
      vec4 face = edge[i];
      vec2 normal = vec2(face.w, -face.z);
      float a = dot(wave.xy - face.xy, normal);
      float b = dot(p - face.xy, normal);
      float overshoot = previousOvershoot;
      previousOvershoot = 0.;
      if (a + abs(b) > front) continue;
      // Intersect the direct or mirrored ray with the finite rock face.
      vec2 hit = wave.xy + radial * (a / max(a + abs(b), .00001));
      float along = dot(hit - face.xy, face.zw);
      float width = dot(edge[(i+1)%sides].xy - face.xy, face.zw);
      float margin = min(along, width - along);
      if (b < 0.) {
        if (margin >= 0.) return vec3(0.);
        continue;
      }
      previousOvershoot = along - width;
      if (margin >= 0.) {
        vec2 bounce = radial + 2. * a * normal;
        field += .84 * packet(bounce, length(bounce), wave);
      } else if (overshoot > 0. && along < 0.) {
        // Between two reflected arcs the shared corner radiates a smaller wave.
        vec2 outgoing = p - face.xy;
        float path = length(wave.xy - face.xy) + length(outgoing);
        float spread = min(overshoot, -along);
        vec2 ray = outgoing * (path / max(length(outgoing), .001));
        field += .84 * packet(ray, path, wave) / (1. + 1.6 * spread);
      }
    }
    return field;
  }

  // Superpose signed heights and slopes before shading the surface.
  vec3 rippleAt(vec2 p) {
    vec3 field = vec3(0.);
    for (int i = 0; i < rippleCount; i++) {
      field += impact(p, ripples[i], contacts[i]);
    }
    return field * inversesqrt(1. + .55 * dot(field,field));
  }
`
