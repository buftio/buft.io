// node scripts/cast-valley.cjs [output directory]
// The insect is smaller than a button. Fold its real wings ahead of time so
// perching on a lamp never wakes a sleeping WebGL scene.
const { chromium } = require('playwright')
const { build } = require('esbuild')
const { mkdir, readFile, writeFile } = require('node:fs/promises')
const path = require('node:path')
const sharp = require('sharp')

async function cast() {
  const dir = process.argv[2] || 'public/valley'
  await mkdir(dir, { recursive: true })
  const { outputFiles } = await build({
    entryPoints: [path.join(__dirname, 'valley-models.ts')],
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'models',
    target: 'es2022',
  })
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    const page = await browser.newPage()
    page.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text())
    })
    await page.addScriptTag({ content: outputFiles[0].text })
    const man = await readFile('public/sitting.glb', 'base64')
    const pilgrim = await page.evaluate((data) => models.pilgrim(data), man)
    const rim = await sharp(Buffer.from(pilgrim.split(',')[1], 'base64'))
      .resize(134, 201)
      .webp({ quality: 87, alphaQuality: 94 })
      .toBuffer()
    await writeFile(path.join(dir, 'pilgrim.webp'), rim)
    console.log('pilgrim', rim.length + ' bytes')
    const rivers = await page.evaluate(() => models.river())
    for (const [id, src] of Object.entries(rivers)) {
      const image = await sharp(Buffer.from(src.split(',')[1], 'base64'))
        .resize({ width: id.endsWith('-phone') ? 720 : 1380 })
        .webp({ quality: 78 })
        .toBuffer()
      await writeFile(path.join(dir, id + '.webp'), image)
      console.log(id, image.length + ' bytes')
    }
    const scenes = await page.evaluate(() => models.cast())
    for (const [id, views] of Object.entries(scenes)) {
      const frames = await Promise.all(
        views.map((src) =>
          sharp(Buffer.from(src.split(',')[1], 'base64'))
            .resize({ width: id === 'props' ? 224 : 132 })
            .png()
            .toBuffer(),
        ),
      )
      const { width, height } = await sharp(frames[0]).metadata()
      const picture = await sharp({
        create: {
          width: width * frames.length,
          height,
          channels: 4,
          background: '#00000000',
        },
      })
        .composite(
          frames.map((input, i) => ({ input, left: i * width, top: 0 })),
        )
        .webp({ quality: 84, alphaQuality: 88 })
        .toBuffer()
      await writeFile(path.join(dir, id + '.webp'), picture)
      console.log(
        id,
        frames.length + ' × ' + width + ' × ' + height,
        picture.length + ' bytes',
      )
    }
  } finally {
    await browser.close()
  }
}
cast()
