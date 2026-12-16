export function Strata() {
  return (
    <svg
      className="spera-strata"
      viewBox="0 0 1200 1100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="spera-earth" x2="0" y2="1">
          <stop stopColor="#86422f" stopOpacity=".92" />
          <stop offset=".13" stopColor="#bb7751" stopOpacity=".37" />
          <stop offset=".58" stopColor="#915552" stopOpacity=".31" />
          <stop offset=".96" stopColor="#382848" stopOpacity=".02" />
        </linearGradient>
        <linearGradient id="spera-sediment">
          <stop stopColor="#9a504a" stopOpacity=".52" />
          <stop offset=".3" stopColor="#e6995e" stopOpacity=".09" />
          <stop offset=".7" stopColor="#e6995e" stopOpacity=".09" />
          <stop offset="1" stopColor="#9a504a" stopOpacity=".52" />
        </linearGradient>
        <path
          id="spera-root"
          d="M0 0V31L13 46 9 72 17 94 11 66 18 43 9 28 22 14 29 37 25 11 42 0H28L6 24 14 0ZM12 49-2 56-16 78-1 62 13 57Z"
        />
        <g id="spera-crystal">
          <path fill="#754361" d="M0 0-41-11-95-75-94-125-41-97 0-28Z" />
          <path fill="#c58587" d="M0 0-72-70-94-125-41-97 0-28Z" />
          <path fill="#ffe5a7" d="M-94-125-72-70-41-97Z" />
          <path fill="#ffb193" d="M0 0-41-97 0-28Z" />
        </g>
        <g id="spera-quartz">
          <use href="#spera-crystal" transform="rotate(22) scale(.93 1.27)" />
          <use href="#spera-crystal" transform="rotate(70) scale(.8)" />
          <use href="#spera-crystal" transform="rotate(-18) scale(.65)" />
        </g>
        <pattern
          id="spera-stone"
          width="367"
          height="248"
          patternUnits="userSpaceOnUse"
        >
          <path
            fill="#875147"
            opacity=".14"
            d="M24 43 42 31 59 39 42 46ZM219 187l27-9 10 11-27 6ZM164 83l9-5 16 8-14 3ZM68 209l8-3 9 5-10 1ZM292 29l12-18 27 6-5 17-24 4ZM332 147l7-6 6 9Z"
          />
          <path
            stroke="#915557"
            strokeLinecap="round"
            opacity=".24"
            strokeWidth="4"
            d="M13 183h2M74 72h.5M124 194h3M312 221h4M185 66h1M23 193h1M342 123h1M238 13h4M162 39h2M89 177h3M299 78h3M243 134h4M157 126h2"
          />
        </pattern>
      </defs>
      <rect width="1200" height="1100" fill="url(#spera-sediment)" />
      <rect width="1200" height="1100" fill="url(#spera-stone)" />
      <path fill="url(#spera-earth)" d="M0 0H1200V1100H0Z" opacity=".38" />
      <path
        fill="#bb784d"
        opacity=".21"
        d="M0 0H1200V172L1147 181 979 99 764 33 684 73 659 66 579 99 521 78 357 54 189 71 82 146 0 157Z"
      />
      <path
        fill="#894639"
        opacity=".25"
        d="M0 0H1200V75L1066 40 958 32 828 12 670 30 454 15 309 41 245 33 81 75 0 66Z"
      />
      <g fill="#67333a" opacity=".38">
        <use href="#spera-root" transform="translate(117 0) scale(1.66)" />
        <use href="#spera-root" transform="translate(248 0) scale(.73)" />
        <use href="#spera-root" transform="translate(449 0) scale(-.63 .7)" />
        <use href="#spera-root" transform="translate(771 0) scale(1.15)" />
        <use href="#spera-root" transform="translate(1048 0) scale(-2 2.15)" />
      </g>
      <path
        fill="#99556a"
        opacity=".15"
        d="M0 248Q127 187 328 231T717 244Q937 268 1200 183V274Q921 322 669 265T367 259Q229 246 0 330ZM0 411Q139 389 416 471T821 518Q962 499 1200 537V586Q967 515 837 547T418 505Q179 433 0 478Z"
      />
      <g opacity=".72">
        <use href="#spera-quartz" transform="translate(50 461) scale(1.06)" />
        <use
          href="#spera-quartz"
          transform="translate(1162 374) scale(-.72 .94)"
        />
        <use
          href="#spera-quartz"
          transform="translate(153 670) scale(-.67 .77)"
        />
      </g>
      <path
        fill="url(#spera-earth)"
        d="M0 431 53 457 99 448 157 520 83 558 137 608 161 671 266 694 294 741 351 791 348 1045H0ZM1200 355 1135 379 1096 426 1124 480 1080 495 1040 648 918 733 825 898V1055H1200Z"
      />
      <path
        stroke="#fff5cb"
        strokeWidth="5"
        fill="none"
        opacity=".46"
        d="M0 437 53 463 99 454 157 526M160 677 264 700 287 736M1200 361 1135 385 1096 432"
      />
    </svg>
  )
}
