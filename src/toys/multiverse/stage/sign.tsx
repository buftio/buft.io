import { useMemo, useEffect } from 'react'
import * as T from 'three'

export function Sign({
  head,
  line,
  width,
  height,
  base = '#422338',
  ink = '#ffe6af',
}: {
  head?: string
  line: string
  width: number
  height: number
  base?: string
  ink?: string
}) {
  const texture = useMemo(() => {
    const plate = document.createElement('canvas')
    plate.width = 1024
    plate.height = Math.round((1024 * height) / width)
    const g = plate.getContext('2d')!
    const { height: h, width: w } = plate
    g.fillStyle = base
    g.fillRect(0, 0, w, h)
    const v = g.createRadialGradient(
      0.4 * w,
      0.25 * h,
      h * 0.064,
      0.52 * w,
      0.42 * h,
      0.56 * w,
    )
    v.addColorStop(0, '#fff1a929')
    v.addColorStop(1, '#1508162b')
    g.fillStyle = v
    g.fillRect(0, 0, w, h)
    g.fillStyle = ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    if (head) {
      g.font = 'bold ' + Math.round(h * 0.128) + 'px Georgia'
      g.fillText(head, w / 2, h * 0.23, w * 0.85)
      g.fillRect(w * 0.22, h * 0.374, w * 0.56, 3)
    }
    g.font = 'bold ' + Math.round(h * (head ? 0.58 : 0.68)) + 'px Georgia'
    g.fillText(line, w / 2, h * (head ? 0.704 : 0.552), w * 0.876)
    for (const d of [0.04, 0.96]) {
      for (const y of [0.105, 0.895]) {
        g.beginPath()
        g.arc(d * w, y * h, Math.min(7, h * 0.039), 0, Math.PI * 2)
        g.fill()
      }
    }
    const tex = new T.CanvasTexture(plate)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }, [head, line, width, height, base, ink])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}
