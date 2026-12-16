export function watchStone(bird, motion) {
  const wing = bird.querySelector('.wing')
  const feet = bird.querySelector('.feet')
  const body = bird.querySelector('.body')
  let flying = false
  let right = true
  let disturbed = false

  function cross() {
    if (flying) return
    const finish = () => {
      right = !right
      bird.toggleAttribute('data-left', !right)
      bird.removeAttribute('data-flying')
      bird.style.transform = ''
      body.style.transform = ''
      feet.style.transform = ''
      wing.style.transform = ''
      flying = false
    }
    if (motion.matches) return finish()
    flying = true
    bird.toggleAttribute('data-flying', true)
    const start = performance.now()
    const size = bird.parentElement.getBoundingClientRect()
    const lift = Math.min(0.18 * size.width, Math.max(12, size.top - 47))
    const distance = (right ? -1 : 1) * size.width * 0.53
    const height = (right ? 1 : -1) * size.height * 0.008
    const clamp = (x) => Math.max(0, Math.min(1, x))
    function fly(now) {
      const t = (now - start) / 1080
      if (t >= 1 || motion.matches) return finish()
      const u = clamp((t - 0.1) / 0.77)
      const air = Math.sin(u * Math.PI)
      const beat = Math.sin(10 * Math.PI * u)
      const arc = 4 * u * (1 - u)
      const landing = Math.sin(Math.PI * clamp((t - 0.87) / 0.13))
      const crouch = Math.sin(Math.PI * clamp(t / 0.1)) + landing
      const x = distance * u
      const y = height * u - lift * arc + beat * air * 2
      bird.style.transform = 'translate(' + x + 'px,' + y + 'px)'
      body.style.transform =
        'translateY(' +
        crouch * 3 +
        'px) rotate(' +
        (-air * 13 + landing * 9) +
        'deg)'
      feet.style.transform = 'scaleY(' + (1 - 0.89 * arc - 0.45 * crouch) + ')'
      wing.style.transform =
        'rotate(' +
        Math.min(1, air * 3) * (-66 + beat * 62) +
        'deg) scaleX(' +
        (1 + air * 0.52) +
        ')'
      requestAnimationFrame(fly)
    }
    requestAnimationFrame(fly)
  }

  bird.addEventListener('click', cross)
  return () => {
    if (disturbed) return
    disturbed = true
    if (!motion.matches) cross()
  }
}
