// Watch what the renderer actually sends to the GPU. A tap and the opening
// flower each become a single wave, even though several materials see it.
function observeLake() {
  const prototype = WebGL2RenderingContext.prototype
  const names = new WeakMap()
  const locate = prototype.getUniformLocation
  prototype.getUniformLocation = function (program, name) {
    const location = locate.call(this, program, name)
    if (location) names.set(location, name)
    return location
  }
  const upload = prototype.uniform4fv
  window.waves = []
  prototype.uniform4fv = function (location, values, ...rest) {
    if (names.get(location) === 'ripples[0]') {
      for (let i = 0; i < 12; i += 4)
        if (values[i + 3] > 0)
          window.waves.push(Array.from(values.subarray(i, i + 4)))
    }
    return upload.call(this, location, values, ...rest)
  }
}

module.exports = { observeLake }
