// node scripts/bake-deposits.mjs
// Finds the kingdom's fat deposits once, from the same tiles and code the
// browser used to download on every visit, and stores them beside the mask.
import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = new URL('../', import.meta.url)
const { outputFiles } = await build({
  stdin: {
    contents: `
      export { terrain } from './src/components/epam/war/terrain'
      export { fatty, patchArea } from './src/components/epam/war/cells'
      export { CELL } from './src/components/epam/war/sim'
      export { SLIDE_URL, TERRAIN_LEVEL, tileExists, tileUrl } from './src/components/epam/slide-data'
    `,
    resolveDir: fileURLToPath(root),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  alias: { '@': fileURLToPath(new URL('src', root)) },
})
const code = Buffer.from(outputFiles[0].contents).toString('base64')
const {
  terrain,
  fatty,
  patchArea,
  CELL,
  SLIDE_URL,
  TERRAIN_LEVEL,
  tileExists,
  tileUrl,
} = await import('data:text/javascript;base64,' + code)

const file = (url) => new URL('public' + url, root)
const meta = JSON.parse(await readFile(file(SLIDE_URL + '/slide.json'), 'utf8'))

// Copies opaque RGBA tiles into a transparent canvas, like drawImage does.
async function paint(width, height, tiles) {
  const data = new Uint8ClampedArray(width * height * 4)
  for (const { url, left, top } of tiles) {
    const tile = await sharp(fileURLToPath(file(url)))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    const { width: w, height: h } = tile.info
    for (let y = Math.max(0, -top); y < h && top + y < height; y++)
      for (let x = Math.max(0, -left); x < w && left + x < width; x++) {
        const from = (y * w + x) * 4
        data.set(
          tile.data.subarray(from, from + 4),
          ((top + y) * width + left + x) * 4,
        )
      }
  }
  return data
}

const scale = 2 ** (meta.zmax - TERRAIN_LEVEL)
const per = CELL / scale
const [cols, rows] = [
  Math.ceil(meta.width / CELL),
  Math.ceil(meta.height / CELL),
]
const tiles = []
for (let y = 0; y * scale * meta.tile < meta.height; y++)
  for (let x = 0; x * scale * meta.tile < meta.width; x++)
    if (tileExists(meta, TERRAIN_LEVEL, x, y))
      tiles.push({
        url: tileUrl(meta, TERRAIN_LEVEL, x, y),
        left: x * meta.tile,
        top: y * meta.tile,
      })
const width = cols * per
const mask = await paint(width, rows * per, tiles)
const land = terrain(mask, width, cols, rows, per, CELL, meta.mpp, meta.tumors)
const deposits = await fatty(land.deposits, async ({ x, y }) => {
  const { size, um, tiles } = patchArea(meta, x, y)
  return { data: await paint(size, size, tiles), size, um }
})

const out = new URL('src/components/epam/war/fat-deposits.json', root)
const slide = SLIDE_URL.replace('/slides/', '')
await writeFile(out, JSON.stringify({ slide, deposits }, null, 2) + '\n')
console.log(
  `${deposits.length} of ${land.deposits.length} candidates kept for ${slide}`,
)
