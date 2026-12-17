export function PaperBoat() {
  return (
    <svg
      className="paper-boat"
      viewBox="0 0 440 300"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sail" x1="0" x2="1" y1="0" y2=".6">
          <stop stopColor="#fffdd9" />
          <stop offset=".45" stopColor="#ffeb9d" />
          <stop offset=".79" stopColor="#ef9c56" />
          <stop offset="1" stopColor="#bb5238" />
        </linearGradient>
        <linearGradient id="bow" x2=".7" y2="1">
          <stop stopColor="#ffefac" />
          <stop offset="1" stopColor="#bb4933" />
        </linearGradient>
        <linearGradient id="paper-shade" x1=".1" y1=".2" x2=".9" y2="1">
          <stop stopColor="#dc8541" />
          <stop offset=".63" stopColor="#b54d30" />
          <stop offset="1" stopColor="#742336" />
        </linearGradient>
        <linearGradient id="paper-fold" x1=".8" y1=".07" x2=".46" y2="1">
          <stop stopColor="#fffcd5" />
          <stop offset=".44" stopColor="#ffde8f" />
          <stop offset="1" stopColor="#cb6536" />
        </linearGradient>
        <radialGradient id="below-hull">
          <stop stopColor="#240e21" stopOpacity=".95" />
          <stop offset=".48" stopColor="#400d25" stopOpacity=".67" />
          <stop offset="1" stopColor="#3b0d1a" stopOpacity="0" />
        </radialGradient>
        <clipPath id="hull-slats">
          {[198, 205, 211, 218, 224, 233, 238, 245, 251, 260].map((y, i) => (
            <rect
              key={y}
              x={60}
              y={y}
              width={330}
              height={[6, 4, 5, 4, 7, 3, 5, 3, 4, 3][i]}
              rx={1.5}
            />
          ))}
        </clipPath>
        <radialGradient id="reflection">
          <stop stopColor="#e86629" stopOpacity=".8" />
          <stop offset="1" stopColor="#f5b73c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="candle">
          <stop stopColor="#fff5af" />
          <stop offset=".2" stopColor="#ffbc42" stopOpacity=".9" />
          <stop offset="1" stopColor="#e97925" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="moon-wake">
        <defs>
          <radialGradient id="moonpool">
            <stop stopColor="#18355f" />
            <stop offset=".56" stopColor="#152341" stopOpacity=".86" />
            <stop offset="1" stopColor="#111932" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="silver" x2="0" y2="1">
            <stop stopColor="#fff5d5" />
            <stop offset="1" stopColor="#8eaaff" />
          </linearGradient>
          <clipPath id="moon-slats">
            {[218, 225, 234, 242, 248, 254, 262, 269, 275, 281].map((y, i) => (
              <rect
                key={y}
                x={180 + 6 * Math.sin(i * 5)}
                y={y}
                width={81}
                height={i < 4 ? 6 : 4}
                rx="2"
              />
            ))}
          </clipPath>
        </defs>
        <ellipse cx="220" cy="235" rx="222" ry="70" fill="url(#moonpool)" />
        <g className="lost-moon" clipPath="url(#moon-slats)">
          <ellipse cx="223" cy="242" rx="29" ry="34" fill="url(#silver)" />
        </g>
        <path
          d="M102 243h28m8 4h43m66 9h57m-23-21h44m-195-6h30m23 34h14m63 4h21"
          opacity=".6"
          stroke="#a8c9ff"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {[
          [113, 230],
          [155, 251],
          [278, 248],
          [321, 228],
          [192, 261],
          [305, 223],
        ].map(([x, y], i) => (
          <path
            key={x}
            d={'M' + x + ' ' + (y - 4) + 'l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z'}
            fill="#fff3c9"
            style={{ animationDelay: -i * 0.37 + 's' }}
          />
        ))}
      </g>
      <ellipse cx="226" cy="198" rx="184" ry="19" fill="url(#below-hull)" />
      <ellipse
        className="warm-wake"
        cx="226"
        cy="215"
        rx="135"
        ry="68"
        fill="url(#reflection)"
      />
      <g stroke="#ffe79d" strokeLinecap="round">
        <path
          d="M150 180C-52 185 49 211 150 212M180 213H278M292 212C413 206 425 188 313 183M76 183 40 188M35 201C62 220 158 224 207 224M262 223Q393 221 417 202"
          opacity=".47"
        />
        <path
          d="M121 229q65 9 147 4m13-1 32-4m-130 14 62 1m-48 10h28"
          opacity=".72"
          strokeWidth="2"
        />
      </g>
      <g clipPath="url(#hull-slats)" className="warm-wake">
        <g opacity=".42" className="hull-echo">
          <use
            href="#paper-hull"
            transform="translate(-4 287) scale(1 -.462)"
          />
          <path
            opacity=".86"
            stroke="#ffea8b"
            strokeWidth="3"
            d="M279 203v48"
          />
          <ellipse cx="279" cy="247" rx="38" ry="17" fill="url(#candle)" />
        </g>
      </g>
      <g className="adrift">
        <g id="paper-hull">
          <path fill="#792a30" d="m90 123 122 16 145-27-65 80-146 2z" />
          <path fill="#de723e" d="m91 123 120 16 146-27-74 21-67 16z" />
          <path fill="url(#sail)" d="m216 65 74 100-66 11-72-9z" />
          <path fill="url(#paper-shade)" d="m216 65 9 114-76-8z" />
          <path
            stroke="#fff4a9"
            strokeWidth="1.4"
            d="m156 158 60-93 59 80M216 66l8 103"
          />
          <path d="m216 66 13 98-5 2Z" fill="#ffbd6d" />
          <g
            transform="translate(194 129) rotate(-9) scale(.64 .8)"
            stroke="#ffd384"
            strokeWidth="1.7"
          >
            <circle r="20" opacity=".44" />
            <circle r="17" strokeDasharray="1 3" />
            <path d="M0 9Q-8 0 0-12Q8 0 0 9ZM0 10Q-12 9-12-5Q0-2 0 10ZM0 10Q12 9 12-5Q0-2 0 10Z" />
          </g>
          <path fill="#fff5c3" d="m90 123 139 48-76 25z" />
          <path fill="url(#bow)" d="m90 123 75 36 61 20-71 17z" />
          <path fill="url(#sail)" d="m357 112-64 83-138 1z" />
          <path fill="url(#paper-fold)" d="m357 112-83 57-119 27z" />
          <path fill="url(#paper-shade)" d="m155 196 119-27 19 26z" />
          <path fill="#ffc36e" d="m357 112-76 61 12 22-19-26Z" opacity=".68" />
          <path
            stroke="#ffce80"
            d="m123 152 36 39 31-9m34 3 47-11 12 17h-77"
            opacity=".77"
          />
          <path
            stroke="#fff6b3"
            strokeWidth="1.1"
            d="m155 196 119-27 80-55m-64 80-16-25"
          />
          <path stroke="#ffca6e" d="M157 196h137" />
          <path
            stroke="#fff6ce"
            strokeWidth="2"
            d="m90 123 117 40m-52 33 202-84"
          />
        </g>
        <path stroke="#6a282c" strokeWidth="2.2" d="M279 142V88" />
        <path fill="#e85f37" d="M280 87v22l35-17-17-1-11-6z" />
        <path fill="#fff097" d="M280 87v22l9-6-2-18z" />
        <circle
          className="mast-light"
          cx="279"
          cy="87"
          r="54"
          fill="url(#candle)"
        />
        <path d="M279 55v61M254 87h50" stroke="#fff3b4" opacity=".37" />
        <ellipse
          cx="281"
          cy="143"
          rx="45"
          ry="31"
          fill="url(#candle)"
          opacity=".4"
        />
        <path fill="#ffffdd" d="m279 74 3 10 8 3-8 2-3 10-3-10-9-2 9-3z" />
      </g>
    </svg>
  )
}
