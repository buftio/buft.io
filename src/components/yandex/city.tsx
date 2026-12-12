import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { Clay, Instanced, type Item } from '../marketdata/models/clay'

const skies = [
  ['#78b7cf', '#ffcd85', '#fff6bf', '#cb9d87', '#896c66', '#465d61'],
  ['#55afc4', '#ffe2ac', '#ffefa5', '#9ab4b1', '#6b8a95', '#456370'],
  ['#4c809c', '#fff1be', '#fff7c5', '#7da3a6', '#627f90', '#395d60'],
  ['#769aa9', '#ffcd85', '#fff1bc', '#c88e77', '#a16361', '#553f52'],
  ['#855279', '#ffaf6a', '#fff0a3', '#b9645d', '#864760', '#442c46'],
  ['#333559', '#e88767', '#ffe787', '#74465d', '#483755', '#29273d'],
  ['#171c40', '#936591', '#f4e7d1', '#483561', '#292646', '#181e31'],
]

function skyline(hour: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 1440
  canvas.height = 640
  const g = canvas.getContext('2d')!
  const [top, horizon, sun, ...layers] = skies[hour]
  g.translate(0, 200)
  const sky = g.createLinearGradient(0, -200, 0, 370)
  sky.addColorStop(0, top)
  sky.addColorStop(0.57, horizon)
  sky.addColorStop(1, sun)
  g.fillStyle = sky
  g.fillRect(0, -200, 1440, 640)
  const x = 965 - hour * 96
  const y = hour === 6 ? 98 : 84 + Math.pow(hour - 2, 2) * 6
  const light = g.createRadialGradient(x, y, 52, x, y, 290)
  light.addColorStop(0, sun + 'cb')
  light.addColorStop(1, sun + '00')
  g.fillStyle = light
  g.fillRect(0, -200, 1440, 640)
  g.fillStyle = sun
  g.beginPath()
  g.arc(x, y, 52, 0, Math.PI * 2)
  g.fill()
  for (let i = 0; i < 14; i++) {
    g.fillStyle = '#fff2d54a'
    g.beginPath()
    g.ellipse(
      (i * 157 + hour * 29) % 1440,
      -100 + ((i * 41) % 245),
      48 + ((i * 32) % 91),
      3 + (i % 6),
      0,
      0,
      Math.PI * 2,
    )
    g.fill()
  }
  layers.forEach((color, level) => {
    const step = 34 + level * 30
    for (let i = 0; i < 1440 / step; i++) {
      const x = i * step
      const y =
        167 +
        level * 46 +
        Math.floor(49 * Math.sin(i * 1.7 + level)) +
        ((i * 23) % 47) +
        (i % 5 === 0 ? -49 : 0)
      const w = step + 1
      g.fillStyle = color
      g.fillRect(x, y, w, 440 - y)
      g.fillRect(x + 0.2 * w, y - 12, w * 0.41, 13)
      if (i % 3 === 1) g.fillRect(x + 0.3 * w, y - 56, 4, 52)
      g.fillStyle = '#22153335'
      g.fillRect(x + w * 0.68, y, w * 0.32, 440 - y)
      for (let j = 0; j < 3; j++) {
        for (let k = 0; k < 12; k++) {
          const lit = (i * 7 + j * 31 + k * 19) % 9 < hour
          g.fillStyle = lit ? '#ffe796' : '#ffdfb949'
          g.fillRect(x + w * (0.09 + 0.19 * j), y + 9 + k * 18, w * 0.1, 9)
        }
      }
    }
  })
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

const files: Item[] = []
for (let i = 0; i < 7; i++) {
  const h = 0.54 + 0.095 * (i % 3)
  const x = -2.1 + i * 0.165
  files.push({
    position: [x, 0.91 + h * 0.5, 1],
    scale: [0.16, h, 0.66],
    color: ['#cf6244', '#438a83', '#efd9b0', '#c98b3c'][i % 4],
  })
  files.push({
    position: [x, 0.91 + h * 0.65, 1.34],
    scale: [0.12, 0.14, 0.018],
    color: '#fff1c7',
  })
}
for (let i = 0; i < 3; i++) {
  files.push({
    position: [-2.05 + i * 0.37, 1.3, -2.18],
    scale: [0.26, 0.22, 0.035],
    color: ['#feaf7d', '#fff3b1', '#a3d2b5'][i % 3],
    rotation: [0, 0, 0.16 * Math.cos(i)],
  })
}

export function City({ hour }: { hour: number }) {
  const texture = useMemo(() => skyline(hour), [hour])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <>
      <group position={[0, 3.08, -2.4]}>
        <Clay color="#633a30" size={[10.96, 4.98, 0.16]} />
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[10.8, 4.8]} />
          <meshBasicMaterial toneMapped={false} map={texture} />
        </mesh>
        {[-3.4, 0, 3.4].map((x) => (
          <Clay
            key={x}
            shape="slab"
            position={[x, 0, 0.13]}
            size={[0.078, 4.9, 0.08]}
            color="#663f33"
          />
        ))}
        <Clay
          shape="slab"
          size={[10.9, 0.07, 0.11]}
          position={[0, 0.61, 0.14]}
          color="#6f4934"
        />
        <Clay
          color="#ba7850"
          size={[11.1, 0.14, 0.5]}
          position={[0, -2.44, 0.15]}
        />
      </group>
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
      <group
        position={[
          1.27 + Math.min(hour, 3) * 0.09,
          0.89,
          1.32 + Math.min(hour, 3) * 0.18,
        ]}
      >
        <Clay
          color="#db6844"
          shape="cylinder"
          position={[0, 0.17, 0]}
          size={[0.38, 0.34, 0.38]}
        />
        <Clay
          color="#633a30"
          shape="cylinder"
          position={[0, 0.34, 0]}
          size={[0.32, 0.018, 0.32]}
        />
        <Clay
          color="#db6844"
          shape="torus"
          position={[0.21, 0.18, 0]}
          size={0.2}
        />
      </group>
      <Instanced items={files} shape="slab" />
    </>
  )
}
