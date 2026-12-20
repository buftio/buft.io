import { useEffect, useMemo } from 'react'
import * as T from 'three'
import { invoiced, price } from '../../story/mill'

function ledger(paid: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 720
  canvas.height = 520
  const ctx = canvas.getContext('2d')!
  const green = '#205453',
    red = '#972f3a',
    paper = '#ffeac4'
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 720, 520)
  ctx.fillStyle = green
  ctx.fillRect(0, 0, 720, 78)
  ctx.font = 'bold 42px Georgia'
  ctx.fillStyle = paper
  ctx.fillText('The Net', 32, 52)
  ctx.font = 'bold 26px monospace'
  ctx.fillText('AKTS  /  09', 495, 50)
  const total = paid ? price.total : invoiced
  const rows = [
    ['Yarn', price.yarn],
    ['Weaving', price.weaving],
    ['Freight', total - price.yarn - price.weaving],
    ['Net', total],
  ] as const
  rows.forEach(([label, value], i) => {
    const y = 78 + i * 84
    ctx.fillStyle = i % 2 ? '#f5d8aa' : '#fff1d1'
    ctx.fillRect(0, y, 720, 84)
    ctx.fillStyle = '#502436'
    ctx.font = (i === 3 ? 'bold ' : '') + '39px Georgia'
    ctx.fillText(label, 32, y + 55)
    ctx.textAlign = 'right'
    ctx.font = 'bold 39px monospace'
    ctx.fillText(value.toFixed(2), 680, y + 55)
    ctx.textAlign = 'left'
  })
  ctx.fillStyle = paid ? green : red
  ctx.fillRect(0, 414, 720, 106)
  ctx.fillStyle = paper
  ctx.font = 'bold 45px Georgia'
  ctx.fillText('Villagers lost', 32, 480)
  ctx.fillText(String(Math.round(total - price.total)), 644, 480)
  ctx.translate(383, 226)
  ctx.rotate(-0.24)
  ctx.strokeStyle = ctx.fillStyle = paid ? green : red
  ctx.lineWidth = 6
  ctx.strokeRect(-116, -38, 232, 76)
  ctx.font = 'bold 46px monospace'
  ctx.textAlign = 'center'
  ctx.fillText(paid ? 'PAID' : 'OVER', 0, 16)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
export function Accounts({ paid }: { paid: boolean }) {
  const map = useMemo(() => ledger(paid), [paid])
  useEffect(() => () => map.dispose(), [map])
  return (
    <group position={[-7.28, 1.975, 0.48]} rotation={[-0.44, 0.39, -0.05]}>
      <mesh position-z={-0.065}>
        <boxGeometry args={[2.54, 1.87, 0.12]} />
        <meshStandardMaterial color="#542637" />
      </mesh>
      <mesh>
        <planeGeometry args={[2.44, 1.77]} />
        <meshBasicMaterial map={map} />
      </mesh>
    </group>
  )
}
