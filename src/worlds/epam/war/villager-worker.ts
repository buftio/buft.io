import { nuclei } from './folk'
import { traits } from './villager-scan'

export type Sample = {
  key: string
  url: string
  ox: number
  oy: number
  scale: number
  mpp: number
}
export type Population = {
  key: string
  points: Float32Array
  traits: Float32Array
}

async function sample({
  key,
  url,
  ox,
  oy,
  scale,
  mpp,
}: Sample): Promise<Population> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Slide tile unavailable')
  const bitmap = await createImageBitmap(await response.blob())
  try {
    const { width, height } = bitmap
    const ctx = new OffscreenCanvas(width, height).getContext('2d', {
      willReadFrequently: true,
    })
    if (!ctx) throw new Error('No drawing context')
    ctx.drawImage(bitmap, 0, 0)
    const data = ctx.getImageData(0, 0, width, height).data
    const found = nuclei(data, width, height, mpp * scale)
    const points = new Float32Array(found.length)
    for (let k = 0; k < found.length; k += 2) {
      points[k] = (ox + found[k] + 0.5) * scale
      points[k + 1] = (oy + found[k + 1] + 0.5) * scale
    }
    return {
      key,
      points,
      traits: traits(data, width, height, found, mpp * scale, scale, ox, oy),
    }
  } finally {
    bitmap.close()
  }
}
self.onmessage = ({ data }: MessageEvent<Sample>) => {
  sample(data).then(
    (result) =>
      self.postMessage(result, {
        transfer: [result.points.buffer, result.traits.buffer],
      }),
    () => self.postMessage({ key: data.key }),
  )
}
