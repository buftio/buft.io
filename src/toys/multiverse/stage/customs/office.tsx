import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import {
  gold,
  ink,
  ivory,
  pine,
  red,
  wood,
  half,
  random,
  type Model,
} from '@/three/clay/shaded/model'
import { has } from '../../story/types'
import { SetPiece, Shade, up, damp, ease, type StageProps } from '../craft'
import { local } from '../shops'
import { files } from '../desk'

export function paperwork(m: Model) {
  files(m, [7.698, 1.623, 3.529], 338, 5)
  files(m, [7.79, 0.06, 2.04], 911, 8)
  files(m, [-8.293, 0.05, -3.411], 313, 6)
  files(m, [-8.976, 0.05, -2.833], 987, 3)
  for (const d of [-1, 1]) {
    m.box(wood, [6.83 + d * 1.08, 0.76, 4.013], [0.108, 1.368, 0.091])
    m.box(gold, [6.83, 0.746 + d * 0.54, 4.018], [2.26, 0.078, 0.105])
  }
  m.ring(gold, [6.83, 0.75, 4.055], 0.31)
  for (let i = 0; i < 3; i++)
    m.ring(gold, [6.83, 0.75, 4.055], 0.08 + i * 0.066)
  m.box('#81263b', [6.693, 1.583, 3.49], [1.503, 0.037, 1.168], [0, -0.28, 0])
  m.box(ivory, [6.693, 1.604, 3.49], [1.367, 0.009, 0.972], [0, -0.28, 0])
  m.drum(ink, [5.82, 1.687, 3.21], 0.138, 0.234)
  m.ring(gold, [5.82, 1.8, 3.21], 0.134, up)
  m.rod(wood, [5.82, 1.721, 3.21], [5.596, 2.302, 3.14], 0.023)
  m.oval(ivory, [5.665, 2.182, 3.162], [0.074, 0.228, 0.032], [0, 0, 0.36])
}
function official(m: Model) {
  local(m, [0, 0, 0], 1.43, pine)
  m.box('#94283c', [0, 0.763, 0.436], [0.5, 0.5, 0.092], [0.24, 0, -0.11])
  m.ring(gold, [0, 0.761, 0.492], 0.119)
  for (const d of [-1, 1]) {
    m.ring(ink, [d * 0.148, 1.28, 0.457], 0.114)
    m.oval('#ffdfac', [d * 0.148 - 0.048, 1.319, 0.465], [0.021, 0.023, 0.009])
  }
  m.box(ink, [0, 1.274, 0.465], [0.078, 0.023, 0.026])
}
function stamper(m: Model) {
  local(m, [0, -0.74, 0], 1.4, red)
}
function die(m: Model) {
  m.drum('#952238', [0, 0.038, 0], 0.273, 0.076)
  m.drum('#5b2032', [0, 0.106, 0], 0.287, 0.083)
  m.ring(gold, [0, 0.14, 0], 0.269, up)
  m.drum(gold, [0, 0.167, 0], 0.107, 0.06)
  m.drum(wood, [0, 0.283, 0], 0.073, 0.214)
  m.oval('#9d223a', [0, 0.463, 0], [0.181, 0.178, 0.182])
  m.drum(gold, [0, 0.64, 0], 0.069, 0.027)
}

function form() {
  const canvas = document.createElement('canvas')
  canvas.width = 864
  canvas.height = 612
  const g = canvas.getContext('2d')!
  const rnd = random(83)
  const paper = g.createLinearGradient(0, 0, 864, 612)
  paper.addColorStop(0, '#ffe2a3')
  paper.addColorStop(0.48, '#fff4cf')
  paper.addColorStop(1, '#e7ad6d')
  g.fillStyle = paper
  g.fillRect(0, 0, 864, 612)
  g.strokeStyle = '#ad6c42'
  g.lineWidth = 4
  g.strokeRect(24, 24, 816, 564)
  g.lineWidth = 2
  g.strokeRect(34, 34, 796, 544)
  g.fillStyle = '#643324'
  g.textAlign = 'center'
  g.font = 'bold 30px Georgia'
  g.fillText('K O N T U R    ✧    C U S T O M S', 432, 101)
  g.fillRect(90, 131, 684, 2)
  g.font = 'italic 67px Georgia'
  g.fillText('Whoever comes next', 432, 225, 715)
  g.fillStyle = '#a96a40'
  for (let k = 0; k < 6; k++)
    g.fillRect(96, 301 + k * 37, k === 5 ? 353 : 663, 2)
  g.save()
  g.translate(589, 409)
  g.rotate(-0.22)
  g.strokeStyle = g.fillStyle = '#b12132'
  g.lineWidth = 8
  for (const r of [62, 101, 143]) {
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.stroke()
  }
  g.font = 'bold 36px Georgia'
  g.fillText('A    B    C', 0, -104)
  g.fillText('✧  ✧  ✧', 0, 129)
  g.rotate(0.785)
  g.lineWidth = 10
  g.strokeRect(-27, -27, 54, 54)
  g.restore()
  g.fillStyle = '#ba72351e'
  for (let i = 0; i < 10500; i++)
    g.fillRect(rnd() * 864, rnd() * 612, 1 + rnd() * 3, 1 + rnd() * 4)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
export function Office({ run }: StageProps) {
  const registrar = useRef<T.Group>(null),
    worker = useRef<T.Group>(null),
    seal = useRef<T.Group>(null),
    sheet = useRef<T.Mesh>(null)
  const filed = has(run.view.save, 'filed')
  const stamped = useRef(filed),
    start = useRef(-Infinity)
  const print = useMemo(() => form(), [])
  useEffect(() => () => print.dispose(), [print])
  const pins = useRef<Animation | undefined>(undefined)
  useEffect(() => () => pins.current?.cancel(), [])
  const held = useMemo(() => new T.Vector3(), [])
  const angle = useMemo(() => new T.Quaternion(), [])
  useFrame(({ camera, size }, dt) => {
    const quiet = run.view.settings.reduced
    const [x, z] = run.hero.at
    const clerk = registrar.current!
    if (filed && !stamped.current) {
      start.current = run.t
      if (!quiet)
        pins.current = document
          .querySelector('.mv-points')
          ?.animate(
            [
              { opacity: 1 },
              { opacity: 0, offset: 0.14 },
              { opacity: 0, offset: 0.84 },
              { opacity: 1 },
            ],
            2310,
          )
      run.music.tone(86, 0.31, 0.42, quiet ? 0 : 0.134)
    }
    stamped.current = filed
    const t = quiet ? 3 : run.t - start.current
    const attentive = 1 - ease(Math.hypot(x + 6.55, z + 2.98), 1, 4)
    clerk.rotation.y = quiet
      ? 0.225
      : damp(
          clerk.rotation.y,
          attentive * Math.atan2(x + 6.55, Math.max(0.72, z + 2.98)),
          5,
          dt,
        )
    clerk.rotation.x = quiet
      ? 0
      : (1 - attentive) * (0.16 + 0.083 * Math.sin(run.t * 2))
    worker.current!.rotation.y = quiet
      ? -0.52
      : damp(
          worker.current!.rotation.y,
          Math.atan2(x - 6.93, Math.max(0.7, z - 2.53)),
          6,
          dt,
        )
    worker.current!.rotation.x = quiet
      ? 0
      : 0.118 +
        0.046 * Math.sin(run.t * 2.31) +
        0.26 * (1 - ease(t, 0.14, 0.58))
    const press = seal.current!
    const rise = ease(t, 0.176, 0.431)
    const drop = 1 - ease(t, 0.045, 0.143)
    const ready =
      has(run.view.save, 'belt') && run.view.selected?.id === 'stamp' && !filed
    const away = filed ? rise : ready ? 0 : 1
    press.position.set(
      6.71 + 0.52 * away,
      1.62 +
        0.41 * (ready ? 1 : drop) +
        (filed ? 0.27 * Math.sin(Math.PI * rise) : 0),
      3.55 - 0.47 * away,
    )
    press.rotation.z = -0.074 * drop
    const paper = sheet.current!
    paper.visible = filed && t >= 0.14
    if (!paper.visible) return
    paper.position.set(6.693, 1.614, 3.49)
    paper.rotation.set(-half, 0, -0.28)
    paper.scale.setScalar(1)
    if (t >= 2.31) return
    if (
      run.view.panel ||
      run.hero.walking ||
      document.activeElement?.classList.contains('mv-marker')
    ) {
      pins.current?.cancel()
      start.current = -Infinity
      return
    }
    const lift = ease(t, 0.21, 0.679),
      lower = ease(t, 1.87, 2.31)
    const aspect = size.width / size.height
    held
      .set(0, 0.009 - lower * 1.16, -1.31)
      .applyQuaternion(camera.quaternion)
      .add(camera.position)
    paper.position.lerp(held, lift)
    angle.setFromEuler(new T.Euler(-0.12, 0.14, 0.076 + 0.086 * lower))
    paper.quaternion.slerp(angle.premultiply(camera.quaternion), lift)
    paper.scale.setScalar(1 + lift * (Math.min(0.478, 0.722 * aspect) - 1))
  })
  return (
    <>
      <group position={[-6.55, 0, -2.772]} ref={registrar}>
        <SetPiece build={official} />
        <Shade r={0.512} />
      </group>
      <group position={[6.93, 1.461, 2.579]} ref={worker}>
        <SetPiece build={stamper} />
      </group>
      <group ref={seal}>
        <SetPiece build={die} />
      </group>
      <mesh ref={sheet}>
        <planeGeometry args={[1.367, 0.972]} />
        <meshBasicMaterial map={print} />
      </mesh>
    </>
  )
}
