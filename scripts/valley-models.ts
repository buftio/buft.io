import { OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { silkmoth } from '../src/components/paths/wharf/moth'
import { lighting } from '../src/components/paths/wharf/light'

import { banks } from '../src/components/paths/banks'
import { initialDesign } from '../src/components/marketdata/design'
import { buildHarbor } from '../src/components/paths/wharf/harbor'
import { castProps } from './cast-props'

export function cast() {
  const gl = new WebGLRenderer({ antialias: true, alpha: true })
  const stage = new Scene()
  const finish = lighting()
  const view = new OrthographicCamera(-1.1, 1.1, 0.88, -0.88, 0.01, 40)
  view.position.set(-0.45, 3.9, 10)
  view.lookAt(0, 2.968, 0)
  gl.setSize(612, 492)
  const moth = silkmoth(finish)
  stage.add(moth.root)
  moth.root.position.y = 3
  const frames = Array.from({ length: 13 }, (_, i) => {
    const arc = i / 12
    moth.fold(0.12 + arc * 1.16, 0.12 + arc ** 1.32 * 0.95)
    moth.root.rotation.x = -0.18 + 0.43 * arc
    moth.root.rotation.y = -0.21 + 0.36 * arc
    gl.render(stage, view)
    return gl.domElement.toDataURL()
  })
  gl.dispose()
  return { moth: frames, props: castProps() }
}

const dimensions = [
  [1380, 360],
  [720, 396],
]
export function river() {
  const gl = new WebGLRenderer({ antialias: true, alpha: true })
  const pictures: Record<string, string> = {}
  for (const bank of banks) {
    const build = buildHarbor(gl, {
      ...bank,
      design: initialDesign,
      beacon: false,
      oranges: false,
      atDesk: false,
      dawn: false,
    })
    let step = build.next()
    while (!step.done) step = build.next()
    const view = step.value
    for (const [w, h] of dimensions) {
      view.size(w, h, 1.5)
      view.draw(0)
      pictures[bank.from + (w === 720 ? '-phone' : '')] =
        gl.domElement.toDataURL()
    }
    view.dispose()
  }
  gl.dispose()
  return pictures
}
