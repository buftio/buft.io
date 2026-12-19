import * as THREE from 'three'

export const target: [number, number, number] = [0, 0.59, 0]
const view = new THREE.Vector3(5, 6, 10).sub(new THREE.Vector3(...target))
export const setback = 40
export const start = view
  .setLength(view.length() + setback)
  .add(new THREE.Vector3(...target))
  .toArray()
export const home = new THREE.Spherical().setFromVector3(
  new THREE.Vector3(...start).sub(new THREE.Vector3(...target)),
)

export const harborZoom = (zoom: number, depth: number) =>
  zoom * (1 + 5 * depth ** 2)

export function beaconMarker(
  canvasBounds: () => DOMRect,
  travel: { depth: number; focusAmount: number },
) {
  return {
    offsetX: 0,
    offsetY: 0,
    zoom: 1,
    getBoundingClientRect() {
      const box = canvasBounds()
      const diameter = 0.74 * harborZoom(this.zoom, travel.depth)
      const distance = 1 - travel.focusAmount
      box.x += (box.width - diameter) / 2 - this.offsetX * distance
      box.y += (box.height - diameter) / 2 - this.offsetY * distance
      box.width = box.height = diameter
      return box
    },
  }
}

export const shots = [
  {
    theta: home.theta,
    phi: home.phi,
    center: new THREE.Vector3(...target),
    zoom: 1,
  },
  {
    theta: 0.55,
    phi: 1.04,
    center: new THREE.Vector3(0.18, 0.4, 1.42),
    zoom: 1.08,
  },
  {
    theta: 0.615,
    phi: 1.16,
    center: new THREE.Vector3(0.23, 0.52, 0.95),
    zoom: 0.94,
  },
]

export function framing(
  width: number,
  height: number,
  tilt: number,
  blend: number,
  focus: number,
) {
  const portrait = width / height <= 1.15 || (width <= 720 && height > 500)
  const halfHeight = 4.05 * Math.cos(tilt) + 0.95 * Math.sin(tilt) + 0.38
  const availableWidth = portrait
    ? 0.95
    : THREE.MathUtils.lerp(0.6, 0.95, blend)
  const availableHeight = THREE.MathUtils.lerp(
    portrait ? 0.46 : 0.78,
    0.8,
    blend,
  )
  const zoom =
    Math.min(
      (width * availableWidth) / 8.2,
      (height * availableHeight) / Math.max(6.1, 2 * halfHeight),
    ) * THREE.MathUtils.lerp(focus, 1, blend * 0.68)
  const x = portrait ? 0 : -width * 0.165 * (1 - blend)
  const y =
    height * THREE.MathUtils.lerp(portrait ? 0.129 : 0.031, 0.063, blend)

  return { zoom, x, y }
}
