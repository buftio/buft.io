import * as THREE from 'three'
import { centerZ, cos, sin, top, towards, unit, type Pose } from './pose'

// Project the underside of the remaining stone onto the turntable.
// Blur the small footprint map rather than tracing a second shadow pass.
const side = 100,
  diameter = 5.31

function blur(data: Uint8Array, out: Uint8Array, step: number) {
  for (let a = 0; a < side; a++) {
    const row = step === 1 ? a * side : a
    let sum = 0
    for (let b = -2; b < side; b++) {
      if (b + 2 < side) sum += data[row + (b + 2) * step]
      if (b >= 3) sum -= data[row + (b - 3) * step]
      if (b >= 0) out[row + b * step] = sum * 0.2
    }
  }
}

export function contact(root: THREE.Group, pose: Pose) {
  const map = new Uint8Array(side * side)
  const buffer = new Uint8Array(map.length)
  const texture = new THREE.DataTexture(map, side, side, THREE.RedFormat)
  texture.magFilter = texture.minFilter = THREE.LinearFilter
  const shade = new THREE.Mesh(
    new THREE.CircleGeometry(diameter / 2, 80),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { footprint: { value: texture } },
      vertexShader: `varying vec2 uv0;
        void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D footprint;
        varying vec2 uv0;
        void main(){float v=texture2D(footprint,uv0).r;
          gl_FragColor=vec4(.039,.008,.046,.85*smoothstep(.012,.86,v));}`,
    }),
  )
  shade.rotation.x = -Math.PI / 2
  shade.position.set(0, top + 0.003, centerZ)
  shade.layers.enable(1)
  root.add(shade)
  const matrix = new THREE.Matrix4()
  function update(
    group: THREE.Group,
    parts: { vertices: () => Float32Array }[],
  ) {
    const m = matrix.makeRotationFromQuaternion(group.quaternion).elements
    let low = Infinity,
      left = Infinity,
      right = -Infinity,
      up = Infinity,
      down = -Infinity
    for (const part of parts) {
      const v = part.vertices()
      for (let j = 0; j < v.length; j += 3) {
        const x = v[j],
          y = v[j + 1],
          z = v[j + 2]
        const u = m[0] * x + m[4] * y + m[8] * z
        const h = m[1] * x + m[5] * y + m[9] * z
        const w = (m[2] * x + m[6] * y + m[10] * z) * cos - h * sin
        low = Math.min(low, h)
        left = Math.min(left, u)
        right = Math.max(right, u)
        up = Math.min(up, w)
        down = Math.max(down, w)
      }
    }
    shade.visible = Number.isFinite(low)
    if (!shade.visible) return
    pose.bounds.set(
      left * unit - 0.22,
      right * unit + 0.22,
      up * unit - 0.22,
      down * unit + 0.22,
    )
    pose.center.copy(towards).multiplyScalar((top - low * unit) / cos)
    group.position.copy(pose.center)
    map.fill(0)
    const s = (side * unit) / diameter,
      center = ((pose.center.z - centerZ) * side) / diameter
    for (const part of parts) {
      const v = part.vertices()
      for (let j = 0; j < v.length; j += 3) {
        const x = v[j],
          y = v[j + 1],
          z = v[j + 2]
        const h = m[1] * x + m[5] * y + m[9] * z - low
        if (h >= 54) continue
        const i = Math.floor(side / 2 + s * (m[0] * x + m[4] * y + m[8] * z))
        const k = Math.floor(
          side / 2 - center - s * (m[2] * x + m[6] * y + m[10] * z),
        )
        if (i < 0 || i >= side || k < 0 || k >= side) continue
        const n = k * side + i
        map[n] = Math.max(map[n], 255 / (1 + 0.065 * h + 0.0013 * h * h))
      }
    }
    blur(map, buffer, 1)
    blur(buffer, map, side)
    texture.needsUpdate = true
  }
  return { update, dispose: () => texture.dispose() }
}
