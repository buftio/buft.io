const cover =
  'M14 12H359Q400 19 441 12H786Q799 12 799 26V478Q799 491 785 491H433Q400 506 367 491H15Q1 491 1 478V26Q1 12 14 12Z'
const sheet =
  'M20 20Q44 17 105 17C228 17 330 -8 400 26C470 -8 572 17 695 17Q756 17 780 20V461C650 467 489 435 400 474C311 435 150 467 20 461Z'
const edge = 'M20 461C150 467 311 435 400 474C489 435 650 467 780 461'
const seam = 'M400 26V474'

export const binding = (
  <svg
    className="book-binding"
    viewBox="0 0 800 500"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="glite-cloth">
        <stop stopColor="#315348" />
        <stop offset=".014" stopColor="#668476" />
        <stop offset=".045" stopColor="#2d584b" />
        <stop offset=".432" stopColor="#2c5142" />
        <stop offset=".458" stopColor="#122e2b" />
        <stop offset=".472" stopColor="#517167" />
        <stop offset=".513" stopColor="#203e36" />
        <stop offset=".544" stopColor="#102c29" />
        <stop offset=".566" stopColor="#3b6252" />
        <stop offset=".975" stopColor="#365f51" />
        <stop offset="1" stopColor="#193731" />
      </linearGradient>
      <linearGradient id="glite-paper">
        <stop stopColor="#eddab5" />
        <stop offset=".012" stopColor="#fbf1d6" />
        <stop offset=".13" stopColor="#fff9e4" />
        <stop offset=".35" stopColor="#fffbed" />
        <stop offset=".415" stopColor="#fffef2" />
        <stop offset=".466" stopColor="#f7ebd1" />
        <stop offset=".491" stopColor="#d6bc94" />
        <stop offset=".5" stopColor="#ac8662" />
        <stop offset=".507" stopColor="#cdb18a" />
        <stop offset=".532" stopColor="#f5e7cc" />
        <stop offset=".573" stopColor="#fffbeb" />
        <stop offset=".69" stopColor="#fff9e7" />
        <stop offset=".98" stopColor="#faefd4" />
        <stop offset="1" stopColor="#e6d1a9" />
      </linearGradient>
      <linearGradient id="glite-gold" x2="1" y2=".8">
        <stop stopColor="#9d6638" />
        <stop offset=".3" stopColor="#ffe9a4" />
        <stop offset=".55" stopColor="#d3994b" />
        <stop offset=".8" stopColor="#ffe193" />
        <stop offset="1" stopColor="#825028" />
      </linearGradient>
      <linearGradient id="glite-edges">
        <stop stopColor="#bda278" />
        <stop offset=".28" stopColor="#efd6a9" />
        <stop offset=".469" stopColor="#bca27c" />
        <stop offset=".5" stopColor="#7d573f" />
        <stop offset=".538" stopColor="#c3a882" />
        <stop offset=".65" stopColor="#e7cfac" />
        <stop offset="1" stopColor="#ad8e6a" />
      </linearGradient>
      <pattern
        id="glite-fibres"
        width="62"
        height="51"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M6 3h3m14 31h5m16-24h7M4 20l4 2m23-5 4-1m12 30 6-1M11 44h5M56 28h3"
          stroke="#ab8157"
          strokeWidth=".55"
          opacity=".24"
        />
        <path
          d="M12 6h7M4 34h3m10-16h5m11 18h7m-2-16h4m13 16h5M21 50h6"
          stroke="#fff"
          strokeWidth=".85"
          opacity=".55"
        />
        <path
          d="M22 9h1M5 13h1m29 26h1M40 6h1m-20 19h1m6 5h1M12 47h1m36-19h1"
          stroke="#a27546"
          strokeWidth="1.2"
          opacity=".15"
        />
      </pattern>
      <path
        id="glite-clasp"
        d="M2 442H7Q7 484 47 484V491H15Q2 491 2 478Z"
        fill="url(#glite-gold)"
        stroke="#926232"
      />
    </defs>
    <path d={cover} fill="#182f2b" transform="translate(0 3)" />
    <path
      d={cover}
      fill="url(#glite-cloth)"
      stroke="#193a31"
      strokeWidth="1.4"
    />
    <path
      d="M366 18H16Q8 18 8 27V474Q8 484 16 484H368M434 18H784Q792 18 792 27V474Q792 484 784 484H432"
      fill="none"
      stroke="#d6bc80"
      strokeWidth="1.1"
      strokeDasharray="4 3"
      opacity=".72"
    />
    <use href="#glite-clasp" />
    <use href="#glite-clasp" transform="translate(800 0) scale(-1 1)" />
    <path
      d="M15 26H785V473Q785 477 781 477C637 483 518 457 420 486Q400 501 380 486C282 457 163 483 19 477Q15 477 15 473Z"
      fill="#1c251e"
      opacity=".64"
    />
    <path
      d="M16 22L400 27 784 22V474C650 484 489 451 407 487H393C311 451 150 484 16 474Z"
      fill="url(#glite-edges)"
      stroke="#896e4d"
    />
    {[2, 5, 8, 11].map((dy) => (
      <path
        key={dy}
        d={edge}
        transform={`translate(0 ${dy})`}
        fill="none"
        stroke="#fff3ca"
        strokeWidth="1.2"
        opacity=".78"
      />
    ))}
    <path d={sheet} fill="url(#glite-paper)" stroke="#cab18c" strokeWidth="1" />
    <path d={sheet} fill="url(#glite-fibres)" />
    <path d={seam} stroke="#694428" strokeWidth="1.75" opacity=".67" />
    <path d={seam} stroke="#ffefce" opacity=".55" transform="translate(2)" />
    <path d={edge} fill="none" stroke="#876749" opacity=".43" />
  </svg>
)
