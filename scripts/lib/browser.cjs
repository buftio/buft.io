const { chromium } = require('playwright')
const projects = require('../../src/lib/projects.ts')

const site = process.argv[2] || 'http://localhost:8771'

function launch() {
  return chromium.launch({
    channel: 'chrome',
    headless: !process.env.HEADED,
    args: [
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      '--mute-audio',
    ],
  })
}

async function withBrowser(run) {
  const browser = await launch()
  try {
    return await run(browser)
  } finally {
    await browser.close()
  }
}

function device({
  width = 1440,
  height = width < 700 ? 844 : 900,
  touch = width < 500,
  mobile = touch,
  reduced = false,
  ...rest
} = {}) {
  return {
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: touch,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
    ...rest,
  }
}

const desktop = device()
const phone = device({ width: 390 })

function sceneObserver() {
  if (window.scenes) return
  const scenes = (window.scenes = [])
  window.__THREE_DEVTOOLS__ ??= new EventTarget()
  window.__THREE_DEVTOOLS__.addEventListener('observe', ({ detail }) => {
    if (detail.isScene) scenes.push(detail)
  })
  window.piece = (name) =>
    scenes.find((scene) => scene.getObjectByName(name))?.getObjectByName(name)
}

const observeScenes = (page) => page.addInitScript(sceneObserver)

module.exports = {
  ...projects,
  site,
  launch,
  withBrowser,
  device,
  desktop,
  phone,
  observeScenes,
}
