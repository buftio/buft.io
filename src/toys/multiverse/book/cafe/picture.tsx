const honey = '#f1b258'
const red = '#bd4442'
const sea = '#438684'
const ivory = '#fff3ce'
const ink = '#522d32'

function Tutor({ happy }: { happy: boolean }) {
  return (
    <g transform="translate(1 12)">
      <ellipse
        cx="46"
        cy="83"
        rx="40"
        ry="4"
        stroke="none"
        fill="#b07541"
        opacity=".23"
      />
      <path d="M25 78Q19 47 44 48Q65 47 66 78Q48 85 25 78Z" fill={sea} />
      <path d="M46 59Q27 47 33 67L46 62Q66 76 59 55Z" fill={red} />
      <circle cx="46" cy="61" r="3" fill={honey} />
      <g className="mv-tutor-head">
        <path d="M31 19L25 5M56 17L61 4" />
        <circle cx="24" cy="5" r="4" fill={honey} />
        <circle cx="61" cy="4" r="4" fill={honey} />
        <rect x="9" y="28" width="70" height="16" rx="7" fill={honey} />
        <rect x="15" y="13" width="58" height="43" rx="21" fill={sea} />
        <rect x="25" y="23" width="46" height="29" rx="14" fill={ivory} />
        <path d="M37 32v4M58 32v4" strokeWidth="4.5" stroke={ink} />
        <path d="M33 41h4M58 41h4" strokeWidth="3" stroke="#e68c61" />
        <path
          d={happy ? 'M42 40Q47 49 53 40Z' : 'M44 42q4 3 8 -1'}
          fill={happy ? red : 'none'}
        />
      </g>
      <path d="M41 84L34 71L62 70L80 80Z" fill={ivory} />
      <path d="M66 72L80 48L86 51L71 74L64 78Z" fill={honey} />
      <path d="M77 53l6 3M67 70l5 3" />
      <ellipse cx="31" cy="71" rx="8" ry="7" fill={ivory} />
      <ellipse cx="67" cy="66" rx="7" ry="6" fill={ivory} />
    </g>
  )
}

function Desert() {
  return (
    <>
      <circle cx="116" cy="29" r="17" fill={honey} />
      <path d="M90 29h-7m11-13-6-4m51 17h9m-14-14 6-5m-20 41 8 6M51 26h21m-10 6h21" />
      <path
        d="M7 78Q43 37 88 56T155 60Q135 83 74 86Q29 85 7 78Z"
        fill="#efb661"
      />
      <path
        d="M40 66V53Q19 54 19 42V32Q24 23 29 32V42Q31 46 40 45V24Q47 10 53 24V37H61V31Q66 23 70 32V40Q70 47 53 47V64"
        fill={sea}
      />
      <path d="M38 21q-7-14 6-8Q49 0 52 14q13-4 1 7Z" fill={red} />
      <path
        d="M30 70q15-10 34-6M47 26v33M21 79q21-8 37-7M66 85q50-45 91-35q-31 30-91 35Z"
        fill="#d77d46"
      />
      <path d="M80 80q29-21 54-23M102 78l16-9" stroke={honey} />
    </>
  )
}
function Dessert() {
  return (
    <>
      <ellipse cx="81" cy="73" rx="63" ry="13" fill={sea} />
      <ellipse cx="81" cy="70" rx="62" ry="12" fill={ivory} />
      <path d="M44 69V33L93 21Q123 23 123 38V70L94 75Z" fill={honey} />
      <path d="M44 58L95 63L123 58V51L94 56L44 51Z" fill={red} />
      <path d="M44 53L95 58L123 53V48L94 52L44 47Z" fill={ivory} />
      <path d="M43 33L92 20Q124 22 124 37L96 43Z" fill={ivory} />
      <path
        d="M43 33L96 42L124 37V45Q109 52 108 45Q99 55 90 48Q83 60 76 46Q63 51 63 43Q49 49 43 40Z"
        fill={ivory}
      />
      <path d="M95 50V74M49 65l16 2M101 69l13-2" />
      <path
        d="M75 23Q67 10 84 11Q100 9 90 25Q82 36 75 23ZM96 28Q89 15 105 15Q121 17 107 30Q100 37 96 28Z"
        fill={red}
      />
      <path
        d="M83 14L74 7L82 9L85 3L86 10L94 8ZM103 17l-6-8 7 3 5-6-1 7 8 1Z"
        fill={sea}
      />
      <path d="M79 18v1m7-1v1m-4 4v1m18-2v1m6-1v1" stroke={ivory} />
      <path
        d="M26 29v15q0 8 10 4l4-3V29m-7 0v15m0 5v28m103 0V49q-7 0-7-6V29m7 0v15m7-15v14q0 6-7 6"
        fill="none"
      />
    </>
  )
}
function Seat({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M1 81V33Q18 26 34 33V81M8 37v22m9-23v23m9-22v22" fill={honey} />
      <rect x="-3" y="58" width="41" height="8" rx="4" fill={red} />
    </g>
  )
}
function Guest({ ghost }: { ghost: boolean }) {
  return (
    <>
      <ellipse
        cx="80"
        cy="83"
        rx="61"
        ry="4"
        fill="#9d593a"
        opacity=".26"
        stroke="none"
      />
      <Seat x={58} />
      {ghost ? (
        <g className="mv-tutor-ghost">
          <path
            d="M45 60q6-10 6-28a26 26 0 0 1 52 0q0 15 9 28l-14-5-11 6-10-6-10 6-10-6Z"
            fill={ivory}
            fillOpacity=".76"
          />
          <path d="M68 26v7m18-7v7" strokeWidth="5" />
          <ellipse cx="77" cy="40" rx="3" ry="4" fill={ink} />
          <path d="M14 26h21q11 0 7-7q-3-4-6-1M23 32h18m71 1h25q11 0 7 6q-2 4-6 1" />
        </g>
      ) : (
        <>
          <path d="M53 64Q51 39 75 39Q100 38 98 64" fill={red} />
          <circle cx="75" cy="12" r="10" fill={ink} />
          <circle cx="75" cy="28" r="20" fill="#ffcd95" />
          <path d="M55 31Q48 6 76 7Q98 6 95 31Q78 24 77 17L67 25Z" fill={ink} />
          <path d="M67 29v3m15-3v3m-11 6q4 4 8 0" />
          <path d="M56 21q-5-7 2-6q4-9 7-1q9 1 1 6q-2 8-10 1Z" fill={ivory} />
          <circle cx="61" cy="18" r="2.4" fill={honey} />
          <path
            d="M98 53l13-11m-5-4q-3-11 3-3q8-15 7-1q10-6 5 4q-9 15-15 0Z"
            fill="#ffcd95"
          />
        </>
      )}
      <path d="M30 82V67H126V82M22 60H134V68H22Z" fill={sea} />
      <path d="M37 51h-8q-4 9 8 7m-1-10h18q0 12-9 12T36 48Z" fill={ivory} />
    </>
  )
}
function Stray() {
  return (
    <>
      <g transform="rotate(-12 54 54)">
        <ellipse cx="51" cy="52" rx="38" ry="17" fill="#8d3434" />
        <ellipse cx="51" cy="59" rx="33" ry="14" fill="#f3d6a1" />
        <path d="M13 52Q35 82 89 52V65Q55 94 13 65Z" fill={red} />
        <path d="M52 69v9" />
        <circle cx="52" cy="79" r="8" fill={honey} />
        <path d="M50 80h4" />
      </g>
      {[
        [93, 45, 0],
        [119, 43, 15],
        [115, 16, 28],
        [144, 16, 51],
      ].map(([x, y, a]) => (
        <g
          key={x}
          transform={`translate(${x} ${y}) rotate(${a})`}
          fill={ink}
          stroke="none"
        >
          <path d="M-8 5Q-3-8 4-2Q15 10 3 8Q-9 11-8 5Z" />
          <circle cx="-9" cy="-4" r="3" />
          <circle cx="-3" cy="-9" r="3" />
          <circle cx="4" cy="-9" r="3" />
          <circle cx="10" cy="-3" r="3" />
        </g>
      ))}
    </>
  )
}
function Stay() {
  return (
    <>
      <Seat x={15} />
      <Seat x={111} />
      <path d="M50 81V60M110 81V60M39 53H121V61H39Z" fill={sea} />
      <path d="M69 38H88L92 52H65Z" fill={honey} />
      <path d="M64 38L78 32L88 38Z" fill={ivory} />
      <path d="M80 28C47 8 75 0 80 12C91-4 111 10 80 28Z" fill={red} />
      <path d="M55 18l-8-3m7 9-9 1m59-6 9-4m-8 10 8 1" />
    </>
  )
}
export function Picture({ word, happy }: { word: string; happy: boolean }) {
  return (
    <svg
      className="mv-tutor"
      viewBox="0 0 286 109"
      width="286"
      height="109"
      stroke="#733b2c"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      role="img"
      aria-label={word || 'The tutor with a pencil'}
    >
      <Tutor happy={happy} />
      <path d="M95 63q7-10 3-19m5 23q12-8 11-19m-6 24 12-6" stroke={red} />
      <g key={word} transform="translate(125 9)" className="mv-tutor-picture">
        {word === 'desert' ? (
          <Desert />
        ) : word === 'dessert' ? (
          <Dessert />
        ) : word === 'ghost' || word === 'guest' ? (
          <Guest ghost={word === 'ghost'} />
        ) : word === 'stray' ? (
          <Stray />
        ) : word === 'stay' ? (
          <Stay />
        ) : (
          <g opacity=".64">
            <path
              d="M18 71Q72 78 145 70M32 78h49m-6-57c7-19 35-10 27 7-4 9-16 8-16 18"
              strokeWidth="3"
            />
            <circle cx="86" cy="56" r="2" fill={ink} />
          </g>
        )}
      </g>
    </svg>
  )
}
