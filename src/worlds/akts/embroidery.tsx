type Stop = 'mill' | 'storage' | 'shop'

const stitches = [
  [54, 192, 0.5],
  [73, 128, 0.72],
  [105, 148, 0.38],
  [164, 54, 0.8],
  [195, 101, 0.45],
  [228, 72, 0.36],
  [307, 51, 0.62],
  [348, 127, 0.72],
  [380, 83, 0.48],
  [429, 152, 0.78],
  [411, 181, 0.36],
  [462, 213, 0.45],
]
const firs = [
  [25, 269, 0.98],
  [51, 255, 1.48],
  [74, 244, 0.9],
  [91, 230, 0.63],
  [127, 246, 1.25],
  [376, 244, 0.93],
  [402, 221, 0.52],
  [418, 236, 0.76],
  [443, 243, 1.27],
  [462, 252, 0.81],
]
const tree = 'M0-58 11-37H6L17-18H11L22 0H-22L-11-18H-17L-6-37H-11Z'

export function Embroidery({ stop }: { stop: Stop }) {
  const dusk = stop === 'shop'
  const x = stop === 'mill' ? 158 : 366
  return (
    <svg
      className={`market-hills market-hills-${stop}`}
      viewBox="0 0 500 420"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`halo-${stop}`}>
          <stop stopColor="var(--thread-light)" stopOpacity=".63" />
          <stop offset="1" stopColor="var(--thread-light)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`shade-${stop}`}>
          <stop stopColor="#100b29" stopOpacity=".95" />
          <stop offset=".66" stopColor="#140b26" stopOpacity=".77" />
          <stop offset="1" stopColor="#1a0d27" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`gold-${stop}`} x2="0" y2="1">
          <stop stopColor="#fff7ce" />
          <stop offset="1" stopColor="var(--thread-light)" />
        </linearGradient>
      </defs>
      <g fill="var(--thread-light)">
        {stitches.map(([x, y, s]) => (
          <path
            key={x}
            d="M0-10 2-2 10 0 2 2 0 10-2 2-10 0-2-2Z"
            transform={`translate(${x} ${y}) scale(${s})`}
          />
        ))}
      </g>
      <g transform={`translate(${x} 130)`}>
        <circle r="188" fill={`url(#halo-${stop})`} />
        {!dusk && (
          <g fill="var(--thread-light)" opacity=".17">
            <path d="m-48-20-102-67 20 43zm92 8 125-68-14 34zm-19-14 33-116 16 9zm-33-8-65-98 20-8zm31 69 124 52-55 13zm-57-33-86 33 1-13z" />
          </g>
        )}
        <circle
          r="78"
          stroke="var(--thread-light)"
          fill="none"
          strokeDasharray="1 5"
          strokeWidth="2"
        />
        <circle
          r="68"
          stroke="var(--thread-light)"
          fill="none"
          strokeDasharray="8 3"
          opacity=".65"
        />
        <path
          fill={`url(#gold-${stop})`}
          d={
            dusk
              ? 'M0-59a59 59 0 1 0 52 87A56 56 0 0 1 0-59'
              : 'M-59 0a59 59 0 1 0 118 0 59 59 0 1 0-118 0'
          }
        />
      </g>
      <g fill="#ffe1ab" opacity=".58">
        <path d="M60 138h103v-3h-17v-4H87v4H60zm50 8h86v-3h-86zm219-24h77v-3h-27v-5h-29v5h-21zm-16 6h49v-2h-49z" />
        <path d="m242 75 9 2 4 5 5-5 8-2-9 6-4 6-5-6zm34-9 7 2 3 4 4-4 6-2-7 5-3 5-3-5z" />
      </g>
      <path
        d="M-6 227 85 172l14 4 23-21 11 3 62-59 106 98 46-44 15 3 27-25 89 84 29 8v127H-6Z"
        fill="var(--thread-sun)"
      />
      <path
        d="m195 99 106 98 46-44-42 91-113-116-18 21 9-20-21 10zm194 32 98 90-77 12 11-18-27-31-7-27z"
        fill="var(--thread-shade)"
        opacity=".7"
      />
      <path
        d="m195 99 40 37-27-13 3 10-16-13-15 13 2-8-19 5zm194 32 23 22-14-6-6 5-5-8-14 2z"
        fill="#ffe7bd"
        opacity=".83"
      />
      <path
        d="m0 220 81-25 20 5 37-22 87 47 65-58 108 51 61-38 41 36v137H0Z"
        fill="var(--thread-shade)"
      />
      <path
        d="m0 230 81-25 20 5 37-22 87 47 65-58 108 51 61-38 41 36"
        fill="none"
        stroke="#ffe3a5"
        strokeDasharray="4 4"
        opacity=".54"
      />
      <path
        d="M0 240Q162 204 253 252T500 216v137H0Z"
        fill="var(--thread-pine)"
      />
      <ellipse
        cx={x}
        cy="186"
        rx="171"
        ry="53"
        fill={`url(#halo-${stop})`}
        opacity={dusk ? 0.23 : 0.58}
      />
      {firs.map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d={tree} fill="var(--thread-pine)" />
          <path
            d="M0-58 11-37H6L17-18H11L22 0H0Z"
            fill="#ffbc7b"
            opacity=".24"
          />
          <path
            d="M-12-20H0L8-34M0-24V-5"
            fill="none"
            stroke="#ffdda4"
            strokeDasharray="2 3"
            opacity=".65"
          />
        </g>
      ))}
      <ellipse
        cx="254"
        cy="302"
        rx="229"
        ry="120"
        fill={`url(#shade-${stop})`}
      />
      <ellipse
        cx="250"
        cy="301"
        rx="202"
        ry="94"
        fill="none"
        stroke="var(--thread-light)"
        strokeDasharray="4 5"
        opacity=".67"
      />
    </svg>
  )
}
