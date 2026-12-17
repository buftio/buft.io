import { useId } from 'react'
export function Brand() {
  const id = useId()
  return (
    <>
      <span aria-hidden="true" className="brand-lotus">
        <svg
          viewBox="0 0 42 36"
          width={37}
          height={33}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        >
          <defs>
            <radialGradient id={id + 'lotus-glow'}>
              <stop stopColor="#ff8c12" stopOpacity=".95" />
              <stop offset=".42" stopColor="#ff5a0d" stopOpacity=".52" />
              <stop offset="1" stopColor="#ff4100" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse
            className="brand-aura"
            cx="21"
            cy="21"
            rx="19"
            ry="15"
            fill={'url(#' + id + 'lotus-glow)'}
            stroke="none"
          />
          <path d="M21 29Q9 18 21 2Q33 18 21 29ZM21 31Q5 29 5 9Q20 13 21 31ZM21 31Q37 29 37 9Q22 13 21 31Z" />
          <path d="M7 19 1 18Q5 33 21 31Q37 33 41 18L35 19" />
        </svg>
        <svg className="brand-flame" viewBox="0 0 42 36" width={37} height={33}>
          <defs>
            <linearGradient id={id + 'lotus-fire'} x2="0" y2="1">
              <stop stopColor="#ff5919" />
              <stop offset=".57" stopColor="#ffad26" />
              <stop offset="1" stopColor="#fff0a2" />
            </linearGradient>
          </defs>
          <path
            fill={'url(#' + id + 'lotus-fire)'}
            d="M21 28C15 24 16 20 19 16C21 13 22 11 21 8C26 12 22 17 25 19C27 23 24 26 21 28Z"
          />
          <path
            fill="#fff6bb"
            d="M21 28C17 25 20 22 21 18C22 22 25 24 21 28Z"
          />
        </svg>
      </span>
      <span className="brand-name">buft.io</span>
    </>
  )
}
