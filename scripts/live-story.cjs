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
module.exports = { assertLiveStory }
