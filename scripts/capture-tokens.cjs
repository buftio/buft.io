const { chromium } = require('playwright')
const { build } = require('esbuild')
const sharp = require('sharp')
const { projects } = require('../src/lib/projects.ts')

async function renderPieces(items) {
  const { THREE, miniature } = window.studio
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 30)
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  })
  renderer.setSize(320, 320)
  camera.position.set(0.68, 1.2, 4)
  camera.lookAt(0, 0.42, 0)
  const captures = []
  for (const { id, color } of items) {
    const piece = miniature(id, color)
    piece.tick(1.1, 0.74, 0.22)
    scene.add(piece.body)
    renderer.render(scene, camera)
    captures.push(renderer.domElement.toDataURL('image/png').split(',')[1])
    piece.dispose()
    scene.remove(piece.body)
  }
  renderer.dispose()
  return captures
}

async function main() {
  const { outputFiles } = await build({
    stdin: {
      contents: `
        import * as THREE from 'three'
        import { miniature } from './src/components/three/miniatures/collection'
        window.studio = { THREE, miniature }
      `,
      resolveDir: process.cwd(),
    },
    write: false,
    bundle: true,
    minify: true,
  })
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage()
    await page.addScriptTag({ content: outputFiles[0].text })
    const shots = await page.evaluate(renderPieces, projects)
    const tile = 76
    const sprites = await Promise.all(
      shots.map(async (data, i) => {
        const input = await sharp(Buffer.from(data, 'base64'))
          .trim({ threshold: 2 })
          .resize(tile - 4, tile - 4, {
            fit: 'contain',
            background: '#00000000',
          })
          .png()
          .toBuffer()
        return { input, left: i * tile + 2, top: 2 }
      }),
    )
    const sheet = sharp({
      create: {
        width: tile * shots.length,
        height: tile,
        channels: 4,
        background: '#00000000',
      },
    })
    await sheet
      .composite(sprites)
      .webp({ quality: 83, alphaQuality: 87 })
      .toFile(process.argv[2] || 'public/stills/lotuses.webp')
  } finally {
    await browser.close()
  }
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
