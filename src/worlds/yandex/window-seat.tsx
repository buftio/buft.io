import { WindowWorker } from '@/cameos/hiring/worker'
import { Shopper } from '@/cameos/hiring/shopper'
import { candidates } from '@/lib/hiring/candidates'
import { Clay } from '../../three/clay/primitives'
export function seatX(candidate: number, index: number) {
  const { id } = candidates[candidate]
  if (id === 'aiko') return 2.16
  if (id === 'samuel') return -2.067
  return index ? -1.03 : 1.03
}

export function WindowSeat({
  candidate,
  color,
  reduced,
}: {
  candidate: number
  color: string
  reduced: boolean
}) {
  const { id } = candidates[candidate]
  return (
    <>
      <Clay color="#c4973d" size={[0.6, 0.38, 0.65]} position={[0, -0.17, 0]} />
      {id === 'aiko' || id === 'samuel' ? (
        <WindowWorker aiko={id === 'aiko'} reduced={reduced} />
      ) : (
        <Shopper variant={candidate + 1} pose="sit" color={color} />
      )}
    </>
  )
}
