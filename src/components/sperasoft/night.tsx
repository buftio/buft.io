import { memo } from 'react'
import { rand } from './stage'

function forest(offset: number) {
  let d = 'M0 72'
  for (let x = 0; x < 250; x += 20) {
    const h = 26 + Math.floor(rand(x, offset) * 31)
    const ground = 61 + Math.round(Math.sin(x * 0.037 + offset) * 6)
    const a = ground - Math.floor(h * 0.54)
    const b = ground - Math.floor(h * 0.4)
    d +=
      ' L' +
      x +
      ' ' +
      ground +
      'L' +
      (x + 7) +
      ' ' +
      a +
      'L' +
      (x + 3) +
      ' ' +
      b +
      'L' +
      (x + 10) +
      ' ' +
      (ground - h) +
      'L' +
      (x + 17) +
      ' ' +
      b +
      'L' +
      (x + 13) +
      ' ' +
      a +
      'L' +
      (x + 20) +
      ' ' +
      ground
  }
  return d + 'V72Z'
}
const ridges = [forest(13), forest(71)]
const windows = Array.from({ length: 75 }, (_, i) => {
  const x = Math.round(rand(i, 221) * 1190 + 5)
  return {
    x,
    y: Math.round(175 + Math.sin(x * 0.014 + 14) * 8 - rand(i, 28) * 31),
    w: 1 + Math.floor(rand(i, 49) * 3),
  }
})
function Ridge({
  y,
  h,
  step,
  color,
  seed,
}: {
  y: number
  h: number
  step: number
  color: string
  seed: number
}) {
  const n = Math.ceil(1220 / step)
  return (
    <g fill={color}>
      <path d={`M0 ${y - 1}h1200V366H0Z`} />
      {Array.from({ length: n }, (_, i) => (
        <use
          key={i}
          href={'#match-ridge-' + ((i + seed) % 2)}
          x={i * step - 8}
          y={y - h - Math.floor(rand(i, seed) * 9)}
          width={step + 6}
          height={h + 15}
        />
      ))}
    </g>
  )
}
export const Night = memo(function Night() {
  return (
    <svg
      className="spera-night"
      viewBox="0 0 1200 366"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="match-evening" x2="0" y2="1">
          <stop stopColor="#f7e9cc" stopOpacity="0" />
          <stop offset=".19" stopColor="#4b446b" />
          <stop offset=".35" stopColor="#b96a6e" />
          <stop offset=".44" stopColor="#fcbc7f" />
          <stop offset="1" stopColor="#171931" />
        </linearGradient>
        {ridges.map((d, i) => (
          <symbol
            key={i}
            id={'match-ridge-' + i}
            viewBox="0 0 250 72"
            preserveAspectRatio="none"
          >
            <path d={d} />
          </symbol>
        ))}
      </defs>
      <path d="M0 0H1200V366H0Z" fill="url(#match-evening)" />
      {windows.slice(0, 45).map(({ x, w }, i) => (
        <circle
          key={i}
          cx={x}
          cy={Math.round(52 + rand(i, 91) * 57)}
          r={w * 0.22}
          fill="#ffdfac"
        />
      ))}
      <path
        d="M0 131 124 99 163 114 280 69 364 114 458 94 598 156 730 108 822 115 946 85 967 98 1012 91 1113 124 1200 79V366H0Z"
        fill="#685078"
      />
      <path
        d="M0 138 84 122 166 129 204 110 356 149 660 116 899 139 970 113 1102 132 1200 103V366H0Z"
        fill="#473c62"
      />
      <Ridge y={163} h={22} step={133} color="#313451" seed={0} />
      {windows.map(({ x, y, w }, i) => (
        <path
          key={i}
          d={`M${x} ${y}h${w}v1.6h-${w}Z`}
          opacity={0.46 + w * 0.13}
          fill="#ffcc78"
        />
      ))}
      <Ridge y={231} h={61} step={227} color="#222a48" seed={1} />
      <Ridge y={290} h={85} step={310} color="#18213c" seed={2} />
      <Ridge y={361} h={126} step={451} color="#111a32" seed={3} />
    </svg>
  )
})
