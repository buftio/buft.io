import { memo } from 'react'

function Glass() {
  return (
    <defs>
      <linearGradient id="lumi-dawn" x2="0" y2="1">
        <stop stopColor="#183758" />
        <stop offset=".47" stopColor="#508e9b" />
        <stop offset=".73" stopColor="#afc2a4" />
        <stop offset="1" stopColor="#feae6b" />
      </linearGradient>
      <linearGradient id="lumi-copper" x2="1" y2="0">
        <stop stopColor="#341e2e" />
        <stop offset=".16" stopColor="#dda15e" />
        <stop offset=".35" stopColor="#7b4037" />
        <stop offset=".7" stopColor="#311a28" />
        <stop offset="1" stopColor="#bb683c" />
      </linearGradient>
      <linearGradient id="lumi-glass">
        <stop stopColor="#d1fff8" stopOpacity=".52" />
        <stop offset=".13" stopColor="#d1fff8" stopOpacity=".11" />
        <stop offset=".19" stopColor="#efffcc" stopOpacity=".5" />
        <stop offset=".28" stopColor="#d1fff8" stopOpacity=".04" />
        <stop offset=".83" stopColor="#442635" stopOpacity=".62" />
        <stop offset="1" stopColor="#ffc079" stopOpacity=".54" />
      </linearGradient>
      <radialGradient id="lumi-halo">
        <stop stopColor="#ffc15c" stopOpacity=".56" />
        <stop offset=".55" stopColor="#ffb151" stopOpacity=".2" />
        <stop offset="1" stopColor="#f49b4c" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lumi-mist" x2="0" y2="1">
        <stop stopColor="#ffdd9b" stopOpacity="0" />
        <stop offset=".6" stopColor="#fbe5a0" stopOpacity=".38" />
        <stop offset="1" stopColor="#a4e2d8" stopOpacity="0" />
      </linearGradient>
      <g id="lumi-sprig">
        <path
          d="M-2 0Q-3-72 19-121 3-75 2 0ZM1-18Q-3-63-33-60-33-34 1-18ZM2-22Q7-59 36-54 32-35 2-22ZM3-52Q3-91-22-95-24-68 3-52ZM8-70Q15-94 41-92 30-70 8-70ZM14-107Q10-132 26-147 36-129 14-107Z"
          fill="currentColor"
        />
        <path
          d="M-27-54Q-13-46-6-36M8-33Q18-45 30-51M-17-87Q-7-79 0-65M32-88Q19-82 13-75"
          fill="none"
          stroke="#ffd187"
          strokeOpacity=".27"
          strokeWidth="1.4"
        />
      </g>
      <g id="lumi-flask">
        <path
          d="M-11-116H11V-70a36 36 0 0 1 0 70H-11a36 36 0 0 1 0-70Z"
          fill="#b4e9ef"
          fillOpacity=".14"
          stroke="#c0e2d8"
          strokeWidth="2"
        />
        <path d="M-32-44H32Q39-13 11-2H-11Q-39-13-32-44Z" fill="currentColor" />
        <ellipse cy="-44" rx="32" ry="3" fill="#eaf1c1" fillOpacity=".4" />
        <circle cy="-35" r="36" fill="url(#lumi-glass)" />
        <path
          d="M-28-38a28 28 0 0 0 43 29M8-84V-112M-31-42h18"
          stroke="#ffeca9"
          strokeOpacity=".69"
          strokeWidth="1.8"
          fill="none"
        />
        <ellipse
          cx="10"
          cy="-12"
          rx="9"
          ry="3"
          fill="#ffe29e"
          opacity=".5"
          transform="rotate(-14)"
        />
        <path
          d="M-6-110V-81M-26-50Q-23-56-17-59M28-48Q33-26 19-18"
          stroke="#ffefcc"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <rect
          x="-16"
          y="-118"
          width="32"
          height="6"
          rx="3"
          fill="url(#lumi-copper)"
        />
        <path
          d="M-10-119-13-133H13L10-119Z"
          fill="#794033"
          stroke="#b67549"
          strokeWidth="2"
        />
      </g>
    </defs>
  )
}

function Flask({
  x,
  scale,
  color,
}: {
  x: number
  scale: number
  color: string
}) {
  return (
    <g transform={`translate(${x} 0) scale(${scale})`} color={color}>
      <use href="#lumi-flask" />
      <g
        className="lumi-fizz"
        fill="#fff3bf"
        fillOpacity=".28"
        stroke="#fffad0"
        strokeWidth=".9"
      >
        {[-9, 6, -3].map((cx, i) => (
          <circle
            key={cx}
            cx={cx}
            cy={-8}
            r={i === 0 ? 2.8 : 1.65}
            style={{ animationDelay: `-${(i * 1.28 + x * 0.13) % 4}s` }}
          />
        ))}
      </g>
    </g>
  )
}

export const Conservatory = memo(function Conservatory() {
  return (
    <svg
      className="lumi-window"
      viewBox="0 0 800 380"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <Glass />
      <rect width="800" height="380" fill="url(#lumi-dawn)" />
      <path
        fill="#457578"
        d="M0 201 88 154 122 162 192 112 265 152 290 144 414 219 507 136 555 147 642 100 710 153 800 82V380H0Z"
      />
      <path
        fill="#315562"
        d="M0 230 123 191 192 216 307 169 355 185 368 181 417 205 536 169 594 205 663 145 715 173 800 117V380H0Z"
      />
      <path
        fill="#71a0a0"
        opacity=".54"
        d="m123 191 68 25-53-14 17 12zm184-22 47 16-34-7 19 15zm357-24 51 28-47-16 6 8-39 3z"
      />
      <rect y="94" width="800" height="156" fill="url(#lumi-mist)" />
      <path
        d="M140 196l146-6 103 9-116-4zm414-43 178-9-79 7zm-29 39 174-7 27 5-107-1z"
        fill="#fff0b6"
        opacity=".41"
      />
      <path
        fill="#213648"
        d="M0 188Q162 290 297 238T516 233Q686 269 800 151V380H0Z"
      />
      <g color="#173944">
        <use
          href="#lumi-sprig"
          transform="translate(190 315) rotate(-18) scale(1.3)"
        />
        <use
          href="#lumi-sprig"
          transform="translate(748 297) scale(-1.4 1.4)"
        />
        <use
          href="#lumi-sprig"
          transform="translate(413 356) rotate(-45) scale(1.5)"
        />
      </g>
      <path
        fill="#ffce91"
        opacity=".14"
        d="M362 0H476L258 380H150ZM501 0H521L293 380H276ZM787 0H827L616 380H565Z"
      />
      <path
        fill="none"
        stroke="#231623"
        strokeWidth="16"
        d="M0 208H800M215 380V214a285 200 0 0 1 570 0V380M500 208V0M354 208 301 63M647 208 698 63"
      />
      <path
        fill="none"
        stroke="#ffc881"
        strokeWidth="3"
        strokeOpacity=".63"
        d="M0 219H800M226 380V214a274 190 0 0 1 548 0V380M511 208V0M365 208 312 63M658 208 709 63"
      />
      {[40, 326, 670].map((x) => (
        <rect
          key={x}
          x={x}
          y="215"
          width="14"
          height="165"
          fill="url(#lumi-copper)"
        />
      ))}
      <g transform="translate(0 337)">
        <path d="M0 0H800V45H0Z" fill="#261822" />
        <path stroke="#c58452" strokeWidth="3" d="M0 0H800" />
        <Flask x={243} scale={1.15} color="#ac4c41" />
        <Flask x={300} scale={0.72} color="#599a90" />
        <Flask x={641} scale={0.9} color="#84425a" />
        <use
          href="#lumi-sprig"
          transform="translate(771 0) rotate(-28) scale(1.35)"
          color="#193738"
        />
        <use
          href="#lumi-sprig"
          transform="translate(710 0) rotate(-7) scale(.77)"
          color="#376050"
        />
        <use
          href="#lumi-sprig"
          transform="translate(746 0) rotate(29) scale(1.14)"
          color="#21473e"
        />
        <use
          href="#lumi-sprig"
          transform="translate(782 0) rotate(-20) scale(.68)"
          color="#4e754b"
        />
      </g>
      <ellipse
        cx="482"
        cy="328"
        rx="344"
        ry="80"
        fill="url(#lumi-halo)"
        opacity=".68"
      />
      <ellipse cx="500" cy="208" rx="287" ry="186" fill="url(#lumi-halo)" />
      <g
        className="lumi-motes"
        stroke="#ffebac"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M388 262h.6M492 282h.2M574 221h.3M591 309h.3M486 207h.7" />
        <path d="M412 220h.3M390 314h.4M524 249h.3M618 248h.3M510 328h.2" />
      </g>
    </svg>
  )
})
