import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, type RefObject } from 'react'
import { CanvasTexture, SRGBColorSpace, Vector3 } from 'three'
import { WindowLight } from './window-light'
import { Waterfront } from './waterfront'
import type { PathPin } from '../../components/paths/pin'
import { clouds, rooftops, shafts } from './rooftops'
import { Clay, Instanced, type Item } from '../../three/clay/primitives'

const skies = [
  ['#21718a', '#ffac6a', '#fff8ca', '#dd8570', '#9a5265', '#243650'],
  ['#55afc4', '#ffe2ac', '#ffefa5', '#9ab4b1', '#6b8a95', '#456370'],
  ['#4c809c', '#fff1be', '#fff7c5', '#7da3a6', '#627f90', '#395d60'],
  ['#769aa9', '#ffcd85', '#fff1bc', '#c88e77', '#a16361', '#553f52'],
  ['#855279', '#ffaf6a', '#fff0a3', '#b9645d', '#864760', '#442c46'],
  ['#333559', '#e88767', '#ffe787', '#74465d', '#483755', '#29273d'],
  ['#171c40', '#936591', '#f4e7d1', '#483561', '#292646', '#181e31'],
]

function spire(g: CanvasRenderingContext2D, stone: string, hour: number) {
  g.save()
  g.translate(655, 0)
  g.fillStyle = stone
  g.beginPath()
  g.moveTo(-8, 82)
  g.lineTo(0, 30)
  g.lineTo(8, 82)
  g.fill()
  g.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 5
    const r = i % 2 ? 4 : 10
    g.lineTo(Math.sin(a) * r, 30 - Math.cos(a) * r)
  }
  g.fillStyle = '#d57945'
  g.fill()
  for (const [x, y, w] of [
    [0, 80, 24],
    [0, 102, 47],
    [0, 151, 72],
    [-58, 179, 40],
    [58, 179, 40],
    [0, 212, 186],
  ]) {
    const left = x - w / 2
    g.fillStyle = stone
    g.fillRect(left, y, w, 305 - y)
    g.fillRect(left - 3, y, w + 6, 5)
    g.fillStyle = '#381c3f3d'
    g.fillRect(left + w * 0.75, y + 5, w * 0.25, 300 - y)
    g.fillStyle = '#ffdda687'
    g.fillRect(left - 3, y, w + 6, 2)
    for (let dx = 5; dx < w - 4; dx += 9) {
      g.fillStyle = hour >= 4 && dx % 2 ? '#ffe298' : '#ffddad62'
      g.fillRect(left + dx, y + 9, 4, Math.min(32, w / 2))
    }
  }
  g.restore()
}

function skyline(hour: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 1440
  canvas.height = 640
  const g = canvas.getContext('2d')!
  const [top, horizon, sun, ...layers] = skies[hour]
  g.translate(0, 200)
  const sky = g.createLinearGradient(0, -200, 0, 370)
  sky.addColorStop(0, top)
  sky.addColorStop(0.4, horizon)
  sky.addColorStop(1, sun)
  g.fillStyle = sky
  g.fillRect(0, -200, 1440, 640)
  const x = 965 - hour * 96
  const y = hour === 6 ? 98 : 84 + Math.pow(hour - 2, 2) * 6
  const light = g.createRadialGradient(x, y, 52, x, y, 290)
  light.addColorStop(0, sun + 'ad')
  light.addColorStop(0.52, sun + '45')
  light.addColorStop(1, sun + '00')
  g.fillStyle = light
  g.fillRect(0, -200, 1440, 640)
  g.fillStyle = hour < 4 ? '#fffdec' : sun
  g.beginPath()
  g.arc(x, y, 52, 0, Math.PI * 2)
  g.fill()
  clouds(g, hour, sun)
  g.strokeStyle = '#3c2c47aa'
  g.lineCap = 'round'
  g.lineWidth = 3
  for (const [x, y] of [
    [721, 92],
    [748, 74],
    [784, 83],
  ]) {
    g.beginPath()
    g.moveTo(x - 11, y - 5)
    g.quadraticCurveTo(x - 3, y - 5, x, y)
    g.quadraticCurveTo(x + 3, y - 8, x + 12, y - 9)
    g.stroke()
  }
  layers.forEach((color, level) => {
    const step = 34 + level * 30
    for (let i = 0; i < 1440 / step; i++) {
      const x = i * step
      const y =
        184 +
        level * 52 +
        Math.floor(36 * Math.sin(i * 1.7 + level)) +
        ((i * 23) % 47) +
        (i % 5 === 0 ? -49 : 0)
      const w = step + 1
      g.fillStyle = color
      g.beginPath()
      g.roundRect(x, y, w, 440 - y, [5, 5, 0, 0])
      g.fill()
      g.fillRect(x + 0.2 * w, y - 12, w * 0.41, 13)
      if (i % 4 === 1) {
        g.fillRect(x + 0.3 * w, y - 44, 3, 33)
        g.fillRect(x + 0.3 * w - 7, y - 39, 17, 2)
        g.fillRect(x + 0.3 * w - 4, y - 33, 11, 1.5)
      }
      g.fillStyle = '#ffda9a97'
      g.fillRect(x + 3, y, w * 0.65, 3)
      g.fillStyle = '#22153335'
      g.fillRect(x + w * 0.68, y, w * 0.32, 440 - y)
      if (level === 2) rooftops(g, i, x, y, w, color, hour)
      for (let j = 0; j < 3; j++) {
        const pane = x + w * (0.09 + 0.19 * j)
        if (level > 0) {
          g.fillStyle = '#29153042'
          g.fillRect(pane - 2, y + 7, w * 0.1 + 4, 433 - y)
        }
        for (let k = 0; y + 9 + k * 18 < 440; k++) {
          const row = y + 9 + k * 18
          const light = (i * 151 + j * 39 + k * 29 + j * k * 5) % 23
          const lit = light < hour * 2 + 2
          g.fillStyle = lit ? '#ffdc89' : light % 3 ? '#fff4c334' : '#db901741'
          g.fillRect(pane, row, w * 0.1, 9)
          if (level === 2) {
            g.fillStyle = '#20163170'
            g.fillRect(pane + 4, row, 1, 9)
            g.fillStyle = '#ffac6f87'
            g.fillRect(pane - 2, row + 9, w * 0.1 + 4, 1)
          }
        }
      }
    }
    if (level === 1) spire(g, color, hour)
    if (level < 2) {
      const fog = g.createLinearGradient(0, 162, 0, 390)
      fog.addColorStop(0, horizon + '00')
      fog.addColorStop(1, horizon + '8e')
      g.fillStyle = fog
      g.fillRect(0, 162, 1440, 228)
    }
  })
  const mist = g.createLinearGradient(0, 196, 0, 440)
  mist.addColorStop(0, horizon + '00')
  mist.addColorStop(1, horizon + '3b')
  g.fillStyle = mist
  g.fillRect(0, 196, 1440, 244)
  shafts(g, x, y, sun, hour)
  g.transform(1, 0, -0.38, 1, 0, 0)
  g.fillStyle = '#fffaea12'
  g.fillRect(361, -200, 29, 640)
  g.fillRect(1113, -200, 55, 640)
  g.fillRect(1179, -200, 11, 640)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

const coffee = 0.348
const cup: Item[] = [
  { position: [0, 0.17, 0], scale: [0.38, 0.34, 0.38], color: '#f65a38' },
  { position: [0, 0.33, 0], scale: [0.39, 0.033, 0.39], color: '#fff1d3' },
  { position: [0, coffee, 0], scale: [0.326, 0.009, 0.326], color: '#502938' },
  { position: [0, 0.057, 0], scale: [0.383, 0.025, 0.383], color: '#ffb84d' },
]

export function City({
  hour,
  air,
  harbor,
  lit,
  reduced,
}: {
  hour: number
  air: RefObject<HTMLDivElement | null>
  harbor: PathPin
  lit: boolean
  reduced: boolean
}) {
  const texture = useMemo(() => skyline(hour), [hour])
  useEffect(() => () => texture.dispose(), [texture])
  const cupX = 1.27 + Math.min(hour, 3) * 0.09
  const cupZ = 1.32 + Math.min(hour, 3) * 0.18
  const point = useMemo(() => new Vector3(), [])
  useFrame(({ camera, size }) => {
    const style = air.current?.style
    if (!style) return
    const place = (name: string, x: number, y: number, z: number) => {
      point.set(x, y, z).project(camera)
      const left = ((point.x + 1) * size.width) / 2
      const bottom = ((point.y + 1) * size.height) / 2
      const transform = `translate(${left.toFixed(2)}px, ${-bottom.toFixed(2)}px)`
      if (style.getPropertyValue(name) !== transform)
        style.setProperty(name, transform)
    }
    place('--coffee', cupX, 0.89 + coffee, cupZ)
    place('--beam', 2.66, 1.17, 2.17)
    const zoom = Math.round(camera.zoom * 100) / 100 + 'px'
    if (style.fontSize !== zoom) {
      style.setProperty('font-size', zoom)
      air.current?.parentElement?.style.setProperty('--office-zoom', zoom)
    }
  })
  return (
    <>
      <mesh position={[0, 2.25, -6.11]}>
        <planeGeometry args={[10.8, 4.8]} />
        <meshBasicMaterial toneMapped={false} map={texture} />
      </mesh>
      <Waterfront
        link={harbor}
        skyline={texture}
        hour={hour}
        lit={lit}
        reduced={reduced}
      />
      <WindowLight cupX={cupX} cupZ={cupZ} hour={hour} />
      <group position={[1.27, 0.892, 1.32]}>
        {[0, 0.013].map((r, i) => (
          <mesh
            key={r}
            position={[0.15, 0, 0.16]}
            rotation={[-Math.PI / 2, 0, -0.42]}
          >
            <ringGeometry args={[0.178 + r, 0.188 + r, 42, 1, 0.32, 5.47]} />
            <meshBasicMaterial
              transparent
              opacity={i ? 0.25 : 0.55}
              color="#301813"
              depthWrite={false}
            />
          </mesh>
        ))}
        <mesh position={[0.36, 0.001, 0.14]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.025, 10]} />
          <meshBasicMaterial color="#542019" transparent opacity={0.62} />
        </mesh>
      </group>
      <group position={[cupX, 0.89, cupZ]}>
        <Instanced items={cup} shape="cylinder" />
        <Clay
          color="#e66944"
          shape="torus"
          position={[0.21, 0.18, 0]}
          size={0.2}
        />
      </group>
    </>
  )
}
