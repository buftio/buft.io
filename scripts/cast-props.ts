import { Mesh, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { type Prop, props } from '../src/components/paths/props'
import {
  Model,
  wood,
  gold,
  red,
  ivory,
  copper,
  ink,
  half,
  pine,
  zero,
  type XYZ,
} from '../src/components/paths/wharf/model'
import { lighting } from '../src/components/paths/wharf/light'
import { mill, lantern } from '../src/components/paths/wharf/buildings'
import { pig, apprentice } from '../src/components/paths/wharf/cargo'

function wheel(m: Model) {
  m.drum(ink, [0, 0, 0], 0.86, 0.234, [half, 0, 0], 0.09, 0.87, 24)
  m.ring(copper, [0, 0, 0.118], 0.679, zero, true)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    m.rod(
      gold,
      [0, 0, 0.142],
      [0.676 * Math.cos(a), 0.676 * Math.sin(a), 0.142],
      0.056,
    )
  }
  m.drum(copper, [0, 0, 0.165], 0.283, 0.138, [half, 0, 0])
  m.oval(gold, [0, 0, 0.278], [0.191, 0.199, 0.146], zero, 0.86)
}

function wagon(m: Model) {
  m.box(wood, [0, 0, 0], [1.394, 0.244, 0.46])
  m.box('#c36946', [0, 0.054, 0.271], [1.536, 0.192, 0.102])
  m.box(pine, [0, 0.112, 0.317], [1.574, 0.082, 0.062])
  m.box(gold, [0, 0.178, 0.306], [1.61, 0.072, 0.119])
  m.rod(gold, [-0.97, 0.057, -0.117], [0.97, 0.057, -0.117], 0.051)
  for (let j = -7; j <= 7; j++)
    m.oval(
      '#ffd575',
      [j * 0.097, 0.117, 0.353],
      [0.026, 0.021, 0.019],
      zero,
      0.43,
    )
  m.box(red, [0, 0.014, 0.36], [0.18, 0.18, 0.044], [0, 0, 0.785])
  m.oval(gold, [0, 0.024, 0.402], [0.048, 0.053, 0.04], zero, 0.61)
}

function skein(m: Model) {
  m.oval('#96104d', zero, [0.832, 0.832, 0.832])
  // Grow the winding in three layers. Individual strands change direction
  // at the edges of each pass, like the yarn on the loom.
  for (let j = 0; j < 3; j++) {
    const slope = [-0.748, 0.428, 1.12][j]
    for (let k = -5; k <= 5; k++) {
      const off = k * 0.138 + (j === 1 ? 0.33 : j === 2 ? -0.32 : 0.23)
      if (Math.abs(off) > 0.79) continue
      const path = (a: number): XYZ => {
        const r = Math.sqrt((0.841 + j * 0.024) ** 2 - off * off)
        const h = off + 0.061 * Math.cos(a)
        return [
          r * Math.sin(a) * Math.cos(slope) - h * Math.sin(slope),
          r * Math.sin(a) * Math.sin(slope) + h * Math.cos(slope),
          r * Math.cos(a),
        ]
      }
      const c = ['#e93281', '#f54a8b', '#bd1c6b'][(k + 6) % 3]
      for (let i = -10; i < 10; i++)
        m.rod(c, path(i * 0.173), path(i * 0.173 + 0.181), 0.074, 0.188)
    }
  }
}

function prop(name: Prop, m: Model) {
  switch (name) {
    case 'visitor':
    case 'blink':
      apprentice(m, [0, -0.938, 0], 1.512, name === 'blink')
      m.drum(
        '#ef9336',
        [0.07, 0.648, 0.072],
        0.21,
        0.251,
        [0, 0, -0.281],
        0.69,
        0.052,
      )
      m.oval('#94ffed', [0.121, 0.81, 0.122], [0.116, 0.116, 0.116], zero, 1.87)
      break
    case 'pig':
      pig(m, [0.017, -0.657, 0.102], 1.527, true)
      m.oval('#ed8c82', [0.329, -0.174, -0.384], [0.48, 0.471, 0.517])
      for (const sign of [-1, 1])
        m.oval(
          '#ffc356',
          [0.581 + sign * 0.053, -0.035, 0.076],
          [0.069, 0.134, 0.041],
          [0, 0, -sign * 0.61],
          0.62,
        )
      m.ring('#f5999b', [0.733, -0.12, -0.633], 0.109, zero, true)
      break
    case 'mill':
      mill(m)
      m.box(wood, [0, 0.539, -0.025], [4.702, 0.287, 3.72])
      m.box(ink, [0, 0.308, -0.025], [4.533, 0.311, 3.544])
      lantern(m, [-1.854, 1.134, 1.574], 1.22)
      return
    case 'wheel':
      wheel(m)
      break
    case 'wool':
      skein(m)
      break
    case 'wagon':
      wagon(m)
      break
    case 'bead':
      m.oval('#e04423', zero, [0.852, 0.852, 0.852], zero, 0.856)
      m.oval(ivory, [-0.39, 0.294, 0.674], [0.134, 0.15, 0.077], zero, 1.67)
  }
}

export function castProps() {
  const gl = new WebGLRenderer({ antialias: true, alpha: true })
  gl.setSize(624, 624)
  const stage = new Scene()
  const finish = lighting()
  finish.morning.value = 0.283
  const view = new OrthographicCamera(-1, 1, 1, -1, 0.01, 50)
  const frames = props.map((name) => {
    const m = new Model(finish)
    prop(name, m)
    const shape = m.group()
    const factory = name === 'mill'
    const y = factory ? 2.69 : 0
    view.zoom = factory ? 1 / 3.087 : 1
    view.position.set(0, y, 12)
    view.lookAt(0, y, 0)
    view.updateProjectionMatrix()
    if (factory) {
      shape.rotation.y = -0.328
      shape.rotation.x = 0.248
    } else {
      shape.position.y = 3
      view.position.y = 3
      if (name === 'wagon') shape.rotation.x = 0.213
      if (name === 'pig') shape.rotation.y = -0.433
      if (name === 'visitor' || name === 'blink') {
        shape.rotation.x = 0.136
        shape.rotation.y = 0.075
      }
    }
    stage.add(shape)
    gl.render(stage, view)
    const image = gl.domElement.toDataURL()
    stage.remove(shape)
    shape.traverse((obj) => {
      if (obj instanceof Mesh) obj.geometry.dispose()
    })
    return image
  })
  finish.clay.dispose()
  finish.lights.dispose()
  gl.dispose()
  return frames
}
