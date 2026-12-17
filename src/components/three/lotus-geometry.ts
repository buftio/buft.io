import * as THREE from 'three'

export function petalTilt(outer: boolean, bloom: number) {
  return outer ? 0.68 + 0.54 * bloom : 0.33 + 0.69 * bloom
}

export function petalGeometry() {
  const geometry = new THREE.BufferGeometry()
  const positions: number[] = [],
    veins: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const copper = new THREE.Color('#a12112'),
    gold = new THREE.Color('#ffe097')
  const rows = 7,
    columns = 4
  for (let y = 0; y <= rows; y++) {
    const t = y / rows
    const curve = Math.sin(Math.PI * t)
    for (let x = 0; x <= columns; x++) {
      const s = (x / columns) * 2 - 1
      const width = Math.pow(curve, 0.86) * 0.42
      veins.push(s, t)
      positions.push(
        s * width,
        t * 1.42,
        curve * (0.14 - s * s * 0.155) + 0.034 * t ** 5,
      )
      const color = copper
        .clone()
        .lerp(gold, Math.pow(Math.abs(s), 4) * 0.48 + t * t * 0.52)
      colors.push(color.r, color.g, color.b)
      if (y < rows && x < columns) {
        const stride = columns + 1
        const a = y * stride + x
        indices.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride)
      }
    }
  }
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  )
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(veins, 2))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export const petalCount = 16
export function etchPetal(
  shader: THREE.WebGLProgramParametersWithUniforms,
  motion: { value: Float32Array },
  blooms: { value: Float32Array },
) {
  shader.uniforms.floatPose = motion
  shader.uniforms.blooms = blooms
  shader.vertexShader =
    `uniform vec4 blooms[${blooms.value.length / 4}]; varying float occupancy; uniform vec3 floatPose[` +
    motion.value.length / 3 +
    ']; varying vec2 petal;\n' +
    shader.vertexShader
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
      int flower = gl_InstanceID / ${petalCount};
      vec3 tilt = floatPose[flower];
      vec4 bloom = blooms[flower];
      bool outer = gl_InstanceID % ${petalCount} < 9;
      float pitch = outer
        ? mix(${petalTilt(true, 0)}, ${petalTilt(true, 1)}, bloom.y)
        : mix(${petalTilt(false, 0)}, ${petalTilt(false, 1)}, bloom.y);
      // Open from the stem to the tip as the seed head rises.
      float spread = smoothstep(0., .004 + .635*uv.y*uv.y, bloom.z);
      pitch = mix(pitch, max(pitch, bloom.w), spread);
      float s=sin(pitch), c=cos(pitch);
      mat2 unfurl = mat2(c,s,-s,c);
      objectNormal.yz = unfurl * objectNormal.yz;
      mat3 axes = mat3(instanceMatrix);
      float scale = length(axes[0]);
      mat3 local = transpose(axes) / scale;
      vec2 cs = cos(tilt.xz), sn = sin(tilt.xz);
      // Rotate with the seed head, first pitch then roll in lake coordinates.
      mat3 ride = local * mat3(
        cs.y, sn.y, 0.,
        -sn.y*cs.x, cs.y*cs.x, sn.x,
        sn.y*sn.x, -cs.y*sn.x, cs.x
      ) * transpose(local);
      objectNormal = ride * objectNormal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      occupancy=bloom.z;
      petal=uv;
      transformed.yz = unfurl * transformed.yz;
      transformed = ride * transformed * bloom.x + local[1] * tilt.y / scale;`,
      )
  shader.fragmentShader =
    'varying float occupancy; varying vec2 petal;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float t=petal.y;
      float s=abs(petal.x);
      float vein=.5+.5*cos((s-.04*sin(t*6.))*25.);
      float wax=smoothstep(.81,.99,max(s,t));
      vec3 copper=vec3(.91,.31,.15);
      outgoingLight *= mix(copper,vec3(1.2,1.,.89),smoothstep(.27,.97,t));
      outgoingLight *= .96+.10*vein;
      outgoingLight += vec3(1.,.53,.14)*(.32*wax+.051*vein)*t;
      outgoingLight*=1.-.64*occupancy*(1.-smoothstep(.26,.91,t));
      #include <opaque_fragment>
    `,
    )
}
