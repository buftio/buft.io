import { useRef } from 'react'
import { useVisibleMotion } from '../../components/use-visible-motion'

function Clouds() {
  return (
    <svg
      className="glite-clouds"
      viewBox="0 0 800 126"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="glite-cloud" x2="0" y2="1">
          <stop stopColor="#fff0d9" stopOpacity=".1" />
          <stop offset="1" stopColor="#ffdfb8" stopOpacity=".86" />
        </linearGradient>
      </defs>
      <g fill="url(#glite-cloud)">
        <path
          fill="#fff4ce"
          opacity=".69"
          d="m149 87 178-5-91 7-40-1zm403-6 237-10-99 8zm-172 40 58-5 41 1-29 2zM616 56l69-9 45 1zm57 40 97-5-79 6z"
        />
        <path d="M45 88q18-7 51-8c16-12 57-10 65-7 26-22 78-8 89 0q26-4 46 4l98 5-126 6zM328 91l-84 2 31 3z" />
        <path d="M560 81q56-4 80-14c24-3 33-2 47-10 38-16 87 7 97 14l56 3zM627 88l84-5 77 3z" />
        <path d="M-7 64l136-18 73 5zM363 119q41-9 59-6 20-9 57 0l37 2zM520 46l137-13-31 6z" />
      </g>
    </svg>
  )
}

function Rotor() {
  return (
    <svg className="glite-rotor" viewBox="-18 -18 36 36" fill="currentColor">
      <circle r="14" fill="none" stroke="currentColor" strokeWidth=".6" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M-.6 0h1.2l3 17H-1Z" transform={`rotate(${i * 30})`} />
      ))}
    </svg>
  )
}

function Windmill() {
  return (
    <g
      className="glite-mill"
      transform="translate(672 160)"
      fill="currentColor"
    >
      <path d="M-9 61-1 0h2l9 61H7L0 6l-6 55zm-2-53h22v2h-22z" />
      <path
        d="M-7 58 5 42l-9-12 7-12-5-7m10 47L-5 42l9-12-7-12 5-7"
        fill="none"
        stroke="currentColor"
      />
    </g>
  )
}

export function Horizon() {
  const sky = useRef<HTMLDivElement>(null)
  useVisibleMotion(sky)
  return (
    <div className="glite-horizon" ref={sky} aria-hidden="true">
      <Clouds />
      <svg
        className="glite-land"
        viewBox="0 0 800 420"
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id="glite-heat">
            <stop stopColor="#fff2ce" stopOpacity=".75" />
            <stop offset=".41" stopColor="#ffb25a" stopOpacity=".46" />
            <stop offset="1" stopColor="#ff8750" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glite-edge" cx=".57" cy=".42" r=".67">
            <stop offset=".28" stopColor="#2c142f" stopOpacity="0" />
            <stop offset=".87" stopColor="#2c142f" stopOpacity=".32" />
            <stop offset="1" stopColor="#1b142a" stopOpacity=".58" />
          </radialGradient>
          <linearGradient id="mesa" x2="0" y2="1">
            <stop stopColor="var(--mesa)" />
            <stop offset="1" stopColor="var(--sand)" />
          </linearGradient>

          <linearGradient id="dune" x2=".4" y2="1">
            <stop stopColor="var(--sand)" />
            <stop offset=".7" stopColor="var(--sand-shadow)" />
          </linearGradient>
        </defs>
        <g className="glite-stars">
          <path
            d="M632 92l1.2 4 4 1-4 1.3-1.2 4-1.2-4-4-1.3 4-1zm117-59 1 3 3 1-3 .8-1 3-.9-3-3-.8 3-1zM341 66l1 3 2 .6-2 .6-1 3-.7-3-3-.6 3-.6z"
            fill="#fff0b6"
          />
          {Array.from({ length: 74 }, (_, i) => (
            <circle
              key={i}
              cx={13 + ((i * 239) % 780)}
              cy={7 + ((i * 79) % 214)}
              r={i % 4 === 0 ? 1.1 : 0.52}
              fill="#fff9d2"
            />
          ))}
        </g>

        <path
          fill="var(--mesa-far)"
          opacity=".46"
          d="M0 202 254 177l20-14 7-24 16-4 5 19 9 5 7-3 4-20 13-2 6 22 22 4 28-8 20-18 18 2 11 12 20-3 65 3 28-5 27-11 3-19 10-13 3-15 15-1 3 36 9 1 6 20 22 6 31-9 20-19 18 2 46 107H0z"
        />
        <path
          fill="var(--mesa-far)"
          d="M0 210l82-38 11-30 22-8 5-31h40l6 28 13 1 12 36 28 7 6 29 71 18 51-37 17-4 9-16 24-1 5 15 12 4 7-6 26 4 16-26 9-3 4-19 21-2 4 21 11 3 22 24 33 5 14-9 20 4 32-16 27-4 7-20 20-1 3 13 42 28 34-35 45 6 43-30v228H0Z"
        />
        <g className="glite-heat">
          <ellipse cx="505" cy="174" rx="283" ry="69" fill="url(#glite-heat)" />
          <path
            d="m345 153 52-6 43 1-33 1zm184-9 75-9 111-3-79 5zm-11 23 111-5 37 1-31 1z"
            fill="#fff2b6"
            opacity=".48"
          />
          <path
            d="m350 173 60-3 34 3 32-1 44 1-96 4zm260-21 81-6-17 4z"
            fill="#fff0ca"
            opacity=".28"
          />
        </g>
        <path
          fill="url(#mesa)"
          d="M0 162l45-20 9-35h23l5 23 19 4 13 35 59 33 37 4 20 8 76 40 42-20 114 7 32-18 99 1 31-19 28-7 24-15 18-5 5-15 7-2 3-23 10-3 3-18 12-2 15 2 5 43 13 2 8 21 25 9v140H0Z"
        />
        <path
          fill="var(--mesa-shade)"
          d="M53 107l-8 35-45 20v48l108 20-48-33 3-36-9-1 6-53zm690 10 6 29-4 12 5 27-8-8-3-28-8-6-1-26-4 29 3 26-6 12-15 4-31 29 123 30v-58l-22-9-8-21-11-2-4-41z"
        />
        <path
          fill="var(--sand)"
          opacity=".52"
          d="M722 117h11l-9 2-3 18-8 6 3 1-6 16-4 1 3-23 10-3zm-15 44 9 3 3-8 3-3-1 12-24 7 2-9zm-54 37 44-17-14 9-2-2zm-206-17 16-26 9-3 4-19h7l-5 2-1 24z"
        />
        <g fill="var(--mesa-shade)" opacity=".69">
          <path d="m124 106 13-1-6 7-5 26 2 14-6-11-2 23-13-20 5-7 6-2z" />
          <path d="m722 167 9-1-8 13-21 9-11 11-45 14 25-11 6-6 22-8 10-9zM759 157l4 5 4 13 12 8 13 5-21 1zm-34-19-5 22-4-10zm-652-27 6 20 12 8-21-2z" />
        </g>
        <path
          fill="var(--sand)"
          opacity=".62"
          d="m722 117 13-2 14 2-15 1zm-11 26 13-1-2 3-7-1zm-11 23 24-5-10 5-8-1-4 5zm-13 19 23-8-7 4zm-49 16 26-9-7 5zM91 144l13 1-2 3-18-1zm27-32 7 2-3 7z"
        />
        <Windmill />
        <path
          fill="url(#dune)"
          d="M0 208q113-23 234 32t301 8q174-54 265-41v213H0Z"
        />
        <path
          fill="var(--sand-shadow)"
          d="M0 205q137 27 234 44t326 47q96 4 240-54v178H0Z"
        />
        <path fill="var(--sand-front)" d="M0 320q152-46 327-7t473 1v125H0Z" />
        <path
          fill="var(--mesa-shade)"
          opacity=".52"
          d="M0 342Q128 295 303 314T693 331Q421 362 263 337T0 363Z"
        />
        <g fill="none" stroke="var(--cactus)" strokeLinecap="round">
          {[
            [47, 287, 0.8],
            [82, 285, 0.52],
            [777, 281, 0.61],
          ].map(([x, y, s]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
              <path d="M0 0v-81" strokeWidth="9" />
              <path
                d="M-20-57v13q0 15 20 14m17-36v8q0 16-17 16"
                strokeWidth="6"
              />
            </g>
          ))}
        </g>
        <path
          fill="var(--cactus)"
          d="M0 283q55 26 151-6 61-17 86-14-49 3-75 18-97 47-162 32zm800-17q-80 26-171 23 63 16 171 9z"
        />
        <rect width="800" height="420" fill="url(#glite-edge)" />
        <g className="glite-stars">
          {[
            [94, 230],
            [99, 231],
            [117, 236],
            [141, 235],
            [172, 242],
            [181, 242],
            [247, 266],
            [260, 265],
            [275, 259],
            [319, 249],
            [660, 223],
            [679, 219],
            [751, 209],
            [756, 210],
            [771, 216],
            [774, 214],
            [790, 217],
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <circle r="5" fill="url(#glite-heat)" opacity=".43" />
              <circle r=".91" fill="#ffdf97" />
            </g>
          ))}
        </g>
      </svg>
      <Rotor />
      <div className="glite-swifts">
        <svg viewBox="405 85 27 11">
          <path d="M406 90q7-2 12 2 4-7 13-6-8 2-12 9-4-5-13-5z" />
        </svg>
        <svg viewBox="386 95 21 9">
          <path d="M387 100q6-1 8 1 4-5 11-5-8 2-10 7-4-3-9-3z" />
        </svg>
        <svg viewBox="430 97 19 8">
          <path d="M431 102q4-2 9 0 3-4 8-4-6 2-8 6-3-3-9-2z" />
        </svg>
      </div>
    </div>
  )
}
