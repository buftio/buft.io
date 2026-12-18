const assert = require('node:assert/strict')

// A failed model can settle on a usable illustrated article. It cannot stand
// in for the running scene when timing transitions or checking its frames.
async function assertLiveStory(page, project) {
  const dialog = page.locator('dialog[data-project="' + project.slug + '"]')
  const live = await dialog.evaluate(
    (d) =>
      d.matches(':modal') &&
      !d.querySelector(
        '.story-print, .scene-still, .scene-error, .project-window-bar[data-loading]',
      ) &&
      !!d.querySelector('article button:not(:disabled)') &&
      [...d.querySelectorAll('article canvas')].some(
        (c) =>
          c.width > 1 &&
          c.height > 1 &&
          c.offsetWidth > 0 &&
          c.offsetHeight > 0,
      ),
  )
  assert(live, project.name + ' did not settle on a playable scene')
}
// Follow the same visible objects in routing, frame and performance checks.
const storyLoop = [
  'akts',
  'glite',
  'sperasoft',
  'kontur',
  'marketdata',
  'yandex',
  'quantori',
  'lumiprobe',
  'epam',
  'akts',
]
function storyDoor(id, waterfront = false) {
  if (waterfront)
    return 'dialog .river-right[data-path="' + id + '"] .river-houses'
  return id === 'sperasoft'
    ? 'dialog .river-right[data-path="sperasoft"] .river-houses'
    : 'dialog article a[data-path="' + id + '"]'
}

// The two kicks and the wave finish once. Measure the idle pitch only after
// that animation stops. A continuing render loop should fail the check.
async function settledPitch(page) {
  await page.locator('.spera-world[data-floodlights]').waitFor()
  await page
    .locator('.spera-world canvas')
    .first()
    .evaluate(async (canvas) => {
      const gl = canvas.getContext('webgl2')
      const original = gl.clear
      const start = performance.now()
      let last = start
      gl.clear = function (mask) {
        last = performance.now()
        return original.call(this, mask)
      }
      try {
        for (;;) {
          await new Promise((resolve) => setTimeout(resolve, 100))
          const now = performance.now()
          if (now - start > 850 && now - last > 240) return
          if (now - start > 5400)
            throw Error(
              'Pitch kept rendering after the children finished playing',
            )
        }
      } finally {
        gl.clear = original
      }
    })
}

async function assertRemembered(page, what) {
  assert.equal(
    await page.evaluate(
      (key) => localStorage.getItem('buft.valley.v1.' + key),
      what,
    ),
    '1',
    'Missing progress for ' + what,
  )
}

module.exports = {
  assertLiveStory,
  storyLoop,
  storyDoor,
  settledPitch,
  assertRemembered,
}
