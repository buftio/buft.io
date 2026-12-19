import {
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three'
import { colorsFor, initialDesign, paintRug } from '../../../carpet/design'
import { swatch } from '../../../carpet/weave'
import { apprentice } from '../wharf/cargo'
import { type Finish } from '../../../three/clay/shaded/model'
import { ease, pulse, sculpt, type Actor } from './actor'

const rows = 44
const cols = 12
const width = 2.02
const step = (width * 13) / (9 * rows)

// The sample on the roof in the Weavers’ Quarter and the one at the mill
// both come from the latest order, even while the full rug is still weaving.
export function flyingRug(finish: Finish): Actor {
  const body = new Group()
  const design = swatch() ?? initialDesign
  const canvas = document.createElement('canvas')
  canvas.width = 270
  canvas.height = 390
  paintRug(canvas.getContext('2d')!, design, canvas.width, canvas.height)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  const cloth = new PlaneGeometry(width, rows * step, cols, rows)
  const points = cloth.attributes.position
  const shade = new Float32BufferAttribute(
    new Float32Array(points.count * 3),
    3,
  )
  cloth.setAttribute('color', shade)
  const fabric = new MeshBasicMaterial({
    map,
    side: DoubleSide,
    vertexColors: true,
  })
  const rug = new Mesh(cloth, fabric)
  body.add(rug)
  const cream = colorsFor(design)[3]
  const fringe = [-1, 1].map((side) =>
    sculpt(
      finish,
      (m) => {
        for (let i = 0; i < 23; i++) {
          const z = (width * (i - 11)) / 23
          const length = 0.177 + 0.023 * Math.sin(i * 5)
          m.rod(
            cream,
            [0, 0, z],
            [side * length, -0.032, z + 0.017 * Math.sin(i)],
            0.017,
          )
          m.oval('#edaf48', [side * 0.034, 0, z], [0.042, 0.03, 0.029])
        }
      },
      body,
    ),
  )
  const rider = sculpt(finish, (m) => apprentice(m, [0, 0, 0], 0.92), body)
  const arms = [-1, 1].map((side) =>
    sculpt(
      finish,
      (m) => {
        m.rod('#6739a1', [0, 0, 0], [side * 0.303, 0.05, 0.16], 0.072)
        m.oval('#bb8aeb', [side * 0.314, 0.054, 0.161], [0.103, 0.096, 0.092])
      },
      rider,
      [side * 0.37, 0.41, 0.044],
    ),
  )

  // Walk the length by tangent angle so the cloth keeps its length even
  // when the leading edge curls up. The rider and fringe follow the folds.
  function bend(phase: number, lift: number) {
    let x = -rows * step * 0.473
    let y = -0.205 + 0.093 * Math.sin(phase * 0.63)
    for (let row = 0; row <= rows; row++) {
      const s = row / rows - 0.5
      const angle =
        0.285 * Math.sin(phase + s * 7) + s * s * (s > 0 ? 2.34 : -1.51) * lift
      const h = Math.sin(angle)
      for (let j = 0; j <= cols; j++) {
        const v = j / cols - 0.5
        const i = row * (cols + 1) + j
        const curl =
          v *
          v *
          (0.417 + 0.18 * Math.cos(phase + s * 5)) *
          Math.cos(Math.PI * s)
        points.setXYZ(i, x, y + curl, v * width)
        const light = 0.95 + 0.38 * h - 0.52 * Math.exp(-46 * (s * s + v * v))
        shade.setXYZ(i, light, light * 0.99, light * 0.945)
      }
      if (row === 0 || row === rows) {
        const end = fringe[row === 0 ? 0 : 1]
        end.position.set(x, y, 0)
        end.rotation.z = angle
      }
      if (row === rows / 2) {
        rider.position.set(x, y + 0.014, 0)
        rider.rotation.z = angle * 0.565
      }
      x += step * Math.cos(angle)
      y += step * h
    }
    points.needsUpdate = shade.needsUpdate = true
  }
  return {
    body,
    warm(gl) {
      gl.initTexture(map)
      void gl.compileAsync(rug, new OrthographicCamera()).catch(() => {})
    },
    apex: [0.5, 0.45],
    start: 0.103,
    end: 0.205,
    size: 1.024,
    pose(t, time) {
      const glide = pulse(t, 0.035, 0.394, 0.895)
      const turn = ease(t, 0.12, 0.8)
      const beat = time * 10.5
      body.rotation.set(
        0.683 - 0.235 * glide,
        -0.681 + turn * 1.06,
        0.211 - turn * 0.428,
      )
      body.position.y += 0.271 * glide
      rider.rotation.y = 0.485 - 0.863 * turn
      rider.rotation.x = -0.344 + 0.068 * Math.cos(beat)
      arms[0].rotation.z = -0.594 - 0.48 * Math.sin(beat * 1.6)
      arms[1].rotation.z = 0.29 + 0.255 * Math.sin(beat)
      bend(beat, glide)
    },
    dispose() {
      fabric.dispose()
      map.dispose()
    },
  }
}
