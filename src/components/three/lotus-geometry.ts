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

export function etchPetal(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.vertexShader =
    'varying vec2 petal;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n petal=uv;',
    )
  shader.fragmentShader =
    'varying vec2 petal;\n' +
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
      #include <opaque_fragment>
    `,
    )
}
