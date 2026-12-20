// Four arcs through the upper and lower lid of the trailer's eye at 0.6s.
export function lid(open: number, lower = false) {
  const y = (low: number, high: number) => Math.round(low + (high - low) * open)
  return `M0 ${y(403, 453)}
    Q200 ${y(497, 314)} 400 ${y(573, 225)}
    Q600 ${y(657, 95)} 800 ${y(650, 130)}
    Q1000 ${y(637, 123)} 1200 ${y(612, 229)}
    Q1400 ${y(578, 330)} 1600 ${y(455, 498)} V${lower ? 910 : -10} H0Z`
}

export const first = 0.21
export const peek = 0.45
export const drift = 1.6

export const eyeImage = '/stills/multiverse/wake.avif'
