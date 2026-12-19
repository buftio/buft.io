import { type Prop, props } from './props'

export function PropSprite({
  name,
  x,
  y,
  size,
}: {
  name: Prop
  x: number
  y: number
  size: number
}) {
  const i = props.indexOf(name)
  return (
    <svg
      x={x}
      y={y}
      width={size}
      height={size}
      viewBox="0 0 1 1"
      overflow="hidden"
      aria-hidden="true"
    >
      <image
        href="/valley/props.webp"
        width={props.length}
        height="1"
        x={-i}
        preserveAspectRatio="none"
      />
    </svg>
  )
}
