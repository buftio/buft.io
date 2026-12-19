const contours = [
  'M37 216Q20 153 58 105T191 50Q251 22 329 46T458 129Q488 189 431 254Q344 318 239 300T108 302Q36 277 37 216Z',
  'M26 188Q50 135 24 68L169 33Q245 54 322 25T469 65L453 199Q505 302 361 314Q261 278 145 323L34 292Z',
  'M30 26H474V322H30Z',
  'M25 41H173L191 23H389L419 57H480V308H334L318 323H21Z',
  'M20 124H62V44H143V103H193V34H289V92H371V44H423V106H485V301H20Z',
  'M30 26H474V322H30Z',
  'M24 49H132V29H369V49H480V288H359V317H129V288H24Z',
  'M24 137Q42 19 146 56Q238 -1 341 46Q454 35 476 147L467 303H38Z',
  'M29 190L53 60L117 24L203 38L266 12L308 42L434 38L478 111L462 201L487 272L355 318L252 298L103 326L17 273Z',
  'M24 28H480V320H24Z',
]
function Backdrop({ n }: { n: number }) {
  if (n === 0)
    return (
      <>
        <ellipse cx="252" cy="176" rx="133" ry="86" strokeDasharray="2 6" />
        {Array.from({ length: 9 }, (_, i) => {
          const a = 3.43 + i * 0.321
          return (
            <path
              key={i}
              d="M0 4Q-11 6-12 -4Q-4 -4 0 4Q-4 0 0 -10Q5 -1 0 4Q6 -6 12 -4Q11 7 0 4Z"
              transform={
                'translate(' +
                (252 + 172 * Math.cos(a)) +
                ' ' +
                (196 + 128 * Math.sin(a)) +
                ')'
              }
            />
          )
        })}
        <path d="M6 137q9 7 18 0t18 0M407 277q9 7 18 0t18 0M52 262q9 7 18 0t18 0M14 158q9 7 18 0t18 0" />
      </>
    )
  if (n === 1)
    return (
      <>
        <path d="M34 109Q120 65 163 123M21 244Q136 159 245 245T465 181M105 257Q207 196 311 296M342 251Q417 211 463 258M181 82H315V135H181ZM211 85V127M292 85V127" />
        <path
          d="M57 283V204M57 234Q40 238 40 216M57 254Q78 257 78 242M420 146V90M420 105Q406 110 406 94"
          strokeWidth="5"
        />
      </>
    )
  if (n === 2)
    return (
      <>
        <path d="M60 44H444V304H60ZM60 174H444M176 44V105H328V44M176 304V243H328V304M219 44V61H285V44M219 304V287H285V304" />
        <circle cx="252" cy="174" r="45" />
        <circle cx="252" cy="174" r="3" />
      </>
    )
  if (n === 3)
    return (
      <>
        <path d="M56 265L416 67M62 271L422 73M158 149H351V195H158ZM170 154V190M196 154V190M222 154V190M248 154V190M274 154V190M300 154V190M326 154V190" />
        <path
          d="M169 48v36M151 66h36M156 53l26 26M156 79l26 -26"
          strokeWidth="8"
        />
        <circle cx="169" cy="66" r="22" />
      </>
    )
  if (n === 4)
    return (
      <>
        <path d="M42 148H458M42 169H458M42 187H458M42 207H458M48 231H458M48 253H458M48 277H458M203 23L56 258M213 25L66 263M237 92L363 26L345 88Z" />
        <path d="M45 75q9 7 18 0t18 0M413 55q9 7 18 0t18 0M266 317q9 7 18 0t18 0" />
      </>
    )
  if (n === 5)
    return (
      <>
        <path d="M189 312V182H315V312M199 312V196H305V312M173 132H331V181H173ZM47 45H174V118H47ZM330 45H457V118H330ZM86 169H141V221H86ZM362 169H417V221H362Z" />
        <path d="M215 241l37 -22 37 22 -37 22ZM215 282l37 -22 37 22 -37 22Z" />
      </>
    )
  if (n === 6)
    return (
      <>
        <path
          d="M197 29L252 211L307 29M76 29L252 211L428 29"
          strokeDasharray="3 5"
        />
        <path d="M207 165H297V274H207ZM207 201H297M49 117H153V167H49ZM87 235H117V267H87ZM87 251H117M102 235V267" />
      </>
    )
  if (n === 7)
    return (
      <>
        <circle cx="366" cy="139" r="64" />
        <circle cx="366" cy="139" r="55" />
        <path d="M325 182L239 273Q217 289 211 264L304 163M78 153L103 137L132 153L161 137L188 153M103 137V111M161 137V111M49 176H207V251H49Z" />
      </>
    )
  if (n === 8)
    return (
      <>
        <path
          d="M39 91L241 163L442 82M83 58L177 172L58 281M263 51L218 176L329 303M95 164L470 256M41 235L462 118"
          strokeDasharray="4 6"
        />
        <path d="M185 171V91H208V114H235V77L254 55L273 77V114H301V91H324V171H185ZM235 171V152Q254 118 273 152V171M185 91L196 68L208 91M301 91L312 68L324 91" />
      </>
    )
  return (
    <>
      <path d="M46 48H458V300H46ZM56 57H448V291H56Z" />
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d={
            'M' +
            (middle(i) - 35) +
            ' 173l35 -55 35 55 -35 55ZM' +
            (middle(i) - 15) +
            ' 173l15 -24 15 24 -15 24Z'
          }
        />
      ))}
    </>
  )
}
function middle(i: number) {
  return 98 + i * 77
}
export function Drawing({ chapter }: { chapter: number }) {
  const n = chapter % 10
  return (
    <g pointerEvents="none">
      <path
        d={contours[n]}
        stroke="#f0c485"
        strokeWidth="1.35"
        fill="#704537"
        fillOpacity=".52"
      />
      <path
        d={contours[n]}
        stroke="#efc9798c"
        strokeDasharray="1 4"
        fill="none"
        transform="translate(8,6) scale(.968,.965)"
      />
      <g
        stroke="#eec883"
        strokeWidth="1.3"
        opacity=".56"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      >
        <Backdrop n={n} />
      </g>
      <g transform="translate(450 42)" fill="#f6ce8c" stroke="#f6ce8c">
        <circle r="19" fill="#281926" strokeWidth=".9" />
        <path d="M0 -23L4 -4L14 0L4 4L0 21L-4 4L-14 0L-4 -4Z" />
        <path d="M0 -15V10L-3 0Z" stroke="none" fill="#55333c" />
      </g>
    </g>
  )
}
