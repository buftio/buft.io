type Size = { width: number; height: number }

export function aboveWords({ width, height }: Size) {
  return (width < 700 || width / height <= 0.94) && height > 500
}

export function arrivalAngle(size: Size) {
  if (aboveWords(size)) return 0.31
  return Math.max(0, Math.min(0.33, 0.65 * (1.58 - size.width / size.height)))
}

export function shortScreen({ height }: Size) {
  return Math.max(0, Math.min(1, (800 - height) / 200))
}

// The painted shoreline has to sit behind the farthest petals, even when the
// portrait camera tilts down to leave space for the title.
export function shoreRise(size: Size, home: number) {
  if (!aboveWords(size)) return 0
  const short = shortScreen(size)
  return 0.114 + 0.087 * short ** 2 * home + (0.042 + 0.05 * short) * (1 - home)
}
