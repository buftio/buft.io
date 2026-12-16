const plates = {
  lake: (
    <>
      <circle cx="45" cy="24" r="15" />
      <path d="M3 43h80M9 48h28m19 0h17M33 52h26m-20 4h14M9 43l17-18 18 18m-10 0 22-24 20 24M46 30l9-4 8 3m-43 2 6-1 5 3" />
      <path d="M9 20q5 0 7 4 2-4 6-4M18 12q4 0 5 3 1-3 5-3" />
    </>
  ),
  games: (
    <>
      <path d="M42 6 16 19v28l26 13 26-13V19L42 6Zm0 54V33l26-14M42 33 16 19" />
      <circle cx="42" cy="19" r="2" />
      <path d="m26 38-9 17m13-10-4 8M20 56h-9m45-6 9 5h14" />
      <g fill="currentColor" stroke="none">
        {[
          [23, 30],
          [29, 39],
          [35, 48],
          [49, 36],
          [61, 30],
          [49, 49],
          [61, 43],
        ].map(([x, y]) => (
          <ellipse key={x + ',' + y} cx={x} cy={y} rx="1.7" ry="2.2" />
        ))}
      </g>
    </>
  ),
  lens: (
    <>
      <circle cx="39" cy="27" r="21" />
      <circle cx="39" cy="27" r="17" />
      <path d="M52 44l17 16 5-5-17-17m2 12 5-5M27 26q0-9 11-11" />
      <circle cx="43" cy="30" r="6" />
      <circle cx="36" cy="24" r="3" />
      <circle cx="31" cy="33" r="2" />
    </>
  ),
  type: (
    <>
      <path d="m14 50 16-22L36 7l28 28-20 6-30 9 20-20m3-21 5-5 26 26-5 5" />
      <circle cx="36" cy="28" r="3" />
      <path pathLength="1" d="M15 51c15 3 17 6 28 4s25-8 33-4" />
    </>
  ),
}

export function Engraving({ plate }: { plate: keyof typeof plates }) {
  return (
    <svg
      data-plate={plate}
      viewBox="0 0 86 66"
      width="86"
      height="66"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {plates[plate]}
    </svg>
  )
}
