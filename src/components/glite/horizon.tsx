export function Horizon() {
  return (
    <svg
      className="glite-horizon"
      viewBox="0 0 800 420"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g className="glite-stars">
        {Array.from({ length: 55 }, (_, i) => (
          <circle
            key={i}
            cx={13 + ((i * 239) % 780)}
            cy={7 + ((i * 79) % 214)}
            r={i % 4 === 0 ? 1.8 : 0.9}
            fill="#fff9d2"
          />
        ))}
        <path d="M740 32a28 28 0 1 0 29 42A31 31 0 0 1 740 32" fill="#ffefa9" />
      </g>
      <g className="glite-clouds" fill="#fff0d9">
        <path d="M46 88h189q-16-14-46-10c-2-18-38-21-54-11C123 38 64 52 69 75q-18 0-23 13" />
        <path d="M574 66h194q-4-9-36-10c-3-15-29-27-62-12-13-6-26-2-33 8q-45 3-63 14" />
        <path d="M365 134h136q-19-9-41-8c-8-17-55-17-57-2q-15-1-38 10" />
      </g>
      <path
        fill="var(--mesa-far)"
        d="M0 210l82-38 11-30 22-8 5-31h40l6 28 13 1 12 36 28 7 6 29 71 18 85-47 59 16 17-26 32-9 5-11h31l4 26 30 33 58-11 33-27 36-4 26-18 45 6 43-30v228H0Z"
      />
      <path
        fill="var(--mesa)"
        d="M0 162l45-20 9-35h23l5 23 19 4 13 35 59 33 37 4 20 8 76 40 42-20 114 7 32-18 99 1 31-19 28-7 24-33 19-1 11-44 28-4 15 2 5 43 13 2 8 21 25 9v140H0Z"
      />
      <path
        fill="var(--mesa-shade)"
        d="M53 107l-8 35-45 20v48l108 20-48-33 3-36-9-1 6-53zm673 11-20 2-11 44-19 1-24 33-28 7-31 19 78 2 17-35 15-5 10-36z"
      />
      <path
        fill="var(--sand)"
        d="M0 208q113-23 234 32t301 8q174-54 265-41v213H0Z"
      />
      <path
        fill="var(--sand-shadow)"
        d="M0 212q206 58 284 67t276 28q96 8 240-54v167H0Z"
      />
      <path fill="var(--sand-front)" d="M0 327q152-46 327-7t473 1v99H0Z" />
      <g fill="none" stroke="var(--cactus)" strokeLinecap="round">
        {[
          [73, 292, 0.9],
          [113, 286, 0.5],
          [716, 294, 1],
          [750, 280, 0.46],
        ].map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M0 0v-81" strokeWidth={13} />
            <path
              d="M-24-57v13q0 15 24 14m19-36v8q0 16-19 16"
              strokeWidth={8}
            />
          </g>
        ))}
      </g>
    </svg>
  )
}
