// Look for a tool-sized patch with stone still above the relief. Sample only
// between strokes, so a hint costs nothing while the player is carving.
export function findPatch(c, radius) {
  const { W, H, cur, target, zone } = c
  let best = 0
  let point = null
  const step = Math.max(2, Math.floor(radius / 4))
  for (let y = radius; y < H - radius; y += radius) {
    for (let x = radius; x < W - radius; x += radius) {
      const center = y * W + x
      if (!zone[center] || cur[center] <= target[center]) continue
      let amount = 0
      for (let j = y - radius; j <= y + radius; j += step) {
        for (let i = x - radius; i <= x + radius; i += step) {
          const k = j * W + i
          if (zone[k]) amount += cur[k] - target[k]
        }
      }
      if (amount > best) {
        best = amount
        point = { x, y }
      }
    }
  }
  return point
}

export function createGuide(surface, chisel, radius) {
  const game = surface.closest('.game')
  const glint = document.querySelector('#glint')
  const width = surface.width
  const height = surface.height
  let timer
  function place(element, point) {
    element.style.left = (point.x / width) * 100 + '%'
    element.style.top = (point.y / height) * 100 + '%'
  }
  function clear() {
    clearTimeout(timer)
    glint.hidden = true
    delete game.dataset.guide
  }
  return {
    clear,
    start() {
      clear()
      chisel.classList.remove('touch')
      game.dataset.guide = ''
    },
    hint(carving) {
      clear()
      timer = setTimeout(() => {
        const point = findPatch(carving, Math.round(radius))
        if (point) {
          place(glint, point)
          glint.hidden = false
        }
      }, 850)
    },
    point(point, touch) {
      chisel.hidden = false
      chisel.classList.toggle('touch', touch)
      chisel.style.width = (radius * 200) / width + '%'
      chisel.style.height = (radius * 200) / height + '%'
      place(chisel, point)
    },
  }
}
