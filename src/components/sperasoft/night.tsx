import { memo } from 'react'
import { rand } from './stage'

function forest(offset: number) {
  let d = 'M0 72'
  for (let x = 0; x < 250; x += 32) {
    const crown = x + 16 + Math.round(rand(x, offset + 1) * 6 - 3)
    const h = 19 + Math.floor(rand(x, offset) * 32)
    const ground = 54 + Math.round(Math.sin(x * 0.032 + offset) * 6)
    const branch = (height: number, side: number) =>
      crown + side + ' ' + (ground - Math.round(h * height))
    d +=
      'L' +
      (x - 1) +
      ' ' +
      ground +
      ' ' +
      [
        branch(0.23, -9),
        branch(0.2, -15),
        branch(0.5, -6),
        branch(0.46, -12),
        branch(0.73, -3),
        branch(0.68, -8),
        branch(1, 0),
        branch(0.69, 8),
        branch(0.74, 4),
        branch(0.49, 13),
        branch(0.55, 7),
        branch(0.23, 16),
        branch(0.26, 10),
        branch(0, 17),
      ].join(' ')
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
        <radialGradient id="match-haze">
          <stop stopColor="#fffbb7" stopOpacity=".81" />
          <stop offset=".36" stopColor="#fc8f61" stopOpacity=".62" />
          <stop offset="1" stopColor="#e2608e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="match-dusk" x2=".17" y2="1">
          <stop stopColor="#894467" />
          <stop offset=".19" stopColor="#ce7368" />
          <stop offset=".69" stopColor="#4d305b" />
          <stop offset="1" stopColor="#242448" />
        </linearGradient>
        <linearGradient id="match-fog" x2="0" y2="1">
          <stop stopColor="#ffa576" stopOpacity="0" />
          <stop offset=".29" stopColor="#fa806b" stopOpacity=".19" />
          <stop offset=".78" stopColor="#758acc" stopOpacity=".13" />
          <stop offset="1" stopColor="#747ec1" stopOpacity="0" />
        </linearGradient>
        <g id="match-cabin">
          <ellipse cy=".2" rx="7" ry="1.8" fill="#18132f" />
          <ellipse
            cy="-5"
            rx="36"
            ry="15"
            fill="url(#match-haze)"
            opacity=".42"
          />
          <path d="M-6 0v-6l6-5 6 5v6Z" fill="#281c3e" />
          <path fill="#fece97" d="M-8-6l8-7 8 7H6L0-11-6-6Z" />
          <path d="M-4-5h2v3h-2zm5 0h2v3H1z" fill="#fff4a5" />
        </g>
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
        fill="url(#match-dusk)"
      />
      <path
        d="M0 138 84 122 166 129 204 110 356 149 660 116 899 139 970 113 1102 132 1200 103V366H0Z"
        fill="#473c62"
      />
      <ellipse
        cx="129"
        cy="142"
        rx="236"
        ry="65"
        fill="url(#match-haze)"
        opacity=".82"
      />
      <ellipse
        cx="1090"
        cy="149"
        rx="226"
        ry="58"
        fill="url(#match-haze)"
        opacity=".76"
      />
      <path
        d="m28 141 119-23 60 2 88-13-93 19-69-3zm946-25 80 13 35-1 99 12-102-6-29 1Z"
        fill="#ffc395"
        opacity=".32"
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
      {[
        42, 62, 130, 147, 158, 211, 236, 980, 1037, 1049, 1072, 1104, 1160,
        1172,
      ].map((x, i) => (
        <use
          key={x}
          href="#match-cabin"
          transform={`translate(${x} ${Math.round(165 + Math.sin(x * 0.092) * 4)}) scale(${(0.55 + 0.5 * rand(i, 2)).toFixed(2)})`}
        />
      ))}
      <rect y="134" width="1200" height="94" fill="url(#match-fog)" />
      <Ridge y={231} h={61} step={227} color="#222a48" seed={1} />
      <rect
        y="208"
        width="1200"
        height="86"
        fill="url(#match-fog)"
        opacity=".46"
      />
      <Ridge y={290} h={85} step={310} color="#18213c" seed={2} />
      <Ridge y={361} h={126} step={451} color="#111a32" seed={3} />
    </svg>
  )
})
