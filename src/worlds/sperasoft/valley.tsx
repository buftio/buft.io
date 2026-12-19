import { memo, useRef } from 'react'
import { useVisibleMotion } from '../../components/use-visible-motion'
import { Strata } from './strata'

const peaks =
  'M0 183 59 153 79 156 122 136 144 146 173 142 189 146 235 114 255 114 316 61 361 94 373 91 411 121 446 107 493 144 523 144 586 176 679 147 715 156 780 135 801 125 845 126 923 93 949 104 988 88 1005 91 1026 76 1069 102 1080 99 1124 130 1155 120 1200 145V330H0Z'
const foothills =
  'M0 171 71 162 125 178 183 162 252 194 302 179 365 181 394 157 418 157 446 134 495 166 514 165 589 215 688 176 737 203 800 177 844 173 865 155 888 160 927 137 955 147 990 134 1045 158 1081 150 1123 159 1200 121V326H0Z'

function Atmosphere() {
  return (
    <defs>
      <radialGradient id="spera-sunshaft" cx=".5" cy=".5" r=".5">
        <stop stopColor="#fff8c5" stopOpacity=".92" />
        <stop offset=".46" stopColor="#ffc66b" stopOpacity=".39" />
        <stop offset="1" stopColor="#ffc37d" stopOpacity="0" />
      </radialGradient>
      <radialGradient
        id="spera-rays"
        gradientUnits="userSpaceOnUse"
        cx="660"
        cy="110"
        r="272"
      >
        <stop stopColor="#fffbd5" stopOpacity=".63" />
        <stop offset=".63" stopColor="#ffe89f" stopOpacity=".18" />
        <stop offset="1" stopColor="#fede7e" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="spera-cabin">
        <stop stopColor="#fffde1" />
        <stop offset=".2" stopColor="#ffdb86" />
        <stop offset="1" stopColor="#ff9c53" stopOpacity="0" />
      </radialGradient>
      <g id="spera-chalet">
        <path d="M-6 0v-7l6-6 6 6v7Z" fill="#693754" />
        <path d="M-9-7l9-8 9 8H6L0-12-6-7Z" fill="#ffebc4" />
        <path d="M-4-6h2v3h-2zm5 0h2v3H1z" fill="#fff89f" />
        <ellipse cy="-5" rx="12" ry="8" fill="url(#spera-cabin)" opacity=".7" />
      </g>
      <linearGradient id="alpenglow" x2="0" y2="1">
        <stop stopColor="#733656" />
        <stop offset=".37" stopColor="#ba6173" />
        <stop offset=".62" stopColor="#ffd09a" />
      </linearGradient>
      <linearGradient id="foothills" x2="0" y2="1">
        <stop stopColor="#68315f" />
        <stop offset=".56" stopColor="#b56672" />
        <stop offset="1" stopColor="#ffb481" />
      </linearGradient>
      <radialGradient id="mountain-haze" cx=".55" cy=".34" r=".5">
        <stop offset=".07" stopColor="#fff2ad" stopOpacity=".97" />
        <stop offset=".28" stopColor="#ffa763" stopOpacity=".55" />
        <stop offset=".77" stopColor="#ef796a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="hanging-mist" x2="0" y2="1">
        <stop stopColor="#ffdc9a" stopOpacity="0" />
        <stop offset=".65" stopColor="#ffbe90" stopOpacity=".48" />
        <stop offset="1" stopColor="#ffcc91" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="spera-cloud" x2="0" y2="1">
        <stop stopColor="#ffc28f" stopOpacity=".36" />
        <stop offset=".75" stopColor="#ffebb6" stopOpacity=".72" />
        <stop offset="1" stopColor="#ffe999" stopOpacity=".9" />
      </linearGradient>
      <path
        id="spera-cloud-bank"
        fill="url(#spera-cloud)"
        d="M0 40q18-10 46-9 20-17 39-12 4-7 17-6 35-30 71 1 32-1 52 16 14-2 29 3l46 5-137 1 64 5-134-2 16-4z"
      />
      <g id="spera-clouds">
        <use
          href="#spera-cloud-bank"
          transform="translate(8 24) scale(1 1.19)"
        />
        <use
          href="#spera-cloud-bank"
          transform="translate(660 9) scale(-1 .8)"
        />
        <use
          href="#spera-cloud-bank"
          transform="translate(672 77) scale(.68 .48)"
        />
        <use
          href="#spera-cloud-bank"
          transform="translate(1192 3) scale(-.95 1)"
        />
      </g>
      <path
        id="valley-pine"
        d="M0 0-4 19-2 18-8 33-5 32-11 47-7 46-14 59-3 57-3 63H2V56L13 59 7 45 10 46 5 32 8 33 2 17 4 19Z"
      />
      <pattern
        id="valley-grove"
        width="130"
        height="64"
        patternUnits="userSpaceOnUse"
      >
        <g fill="#392e4b">
          <use href="#valley-pine" transform="translate(10 18) scale(.72)" />
          <use href="#valley-pine" transform="translate(27 4) scale(.78 1)" />
          <use href="#valley-pine" transform="translate(44 23) scale(.65)" />
          <use href="#valley-pine" transform="translate(55 30) scale(.5)" />
          <use href="#valley-pine" transform="translate(69 17) scale(.8)" />
          <use
            href="#valley-pine"
            transform="translate(85 10) scale(.58 .91)"
          />
          <use href="#valley-pine" transform="translate(99 21) scale(.7)" />
          <use href="#valley-pine" transform="translate(119 1) scale(.92 1)" />
        </g>
      </pattern>
      <g id="valley-ridge">
        <rect width="1500" y="3" height="54" fill="url(#valley-grove)" />
        <rect width="1500" y="52" height="160" fill="#392e4b" />
      </g>
    </defs>
  )
}

export const Valley = memo(function Valley() {
  const valley = useRef<HTMLDivElement>(null)
  useVisibleMotion(valley)
  return (
    <>
      <Strata />
      <div ref={valley} className="spera-valley">
        <svg
          className="spera-clouds"
          viewBox="0 0 2400 360"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <use href="#spera-clouds" />
          <use href="#spera-clouds" x="1200" />
        </svg>
        <svg
          viewBox="0 0 1200 360"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <Atmosphere />
          <path
            fill="#ffdd98"
            opacity=".7"
            d="M40 93 360 88 175 95ZM335 62 616 59 466 65ZM765 64 1151 49 1000 60ZM227 22 421 26 333 27Z"
          />
          <path
            fill="#ef846c"
            d="M0 174 215 129 409 129 485 116 510 129 530 122 581 154 724 125 765 129 800 102 817 106 856 79 935 102 1170 79 1200 86V300H0Z"
          />
          <path fill="url(#alpenglow)" d={peaks} />
          <path
            fill="#ffab7c"
            d="M316 61 361 94 373 91 411 121 385 108 420 147 348 116 370 140 329 115 333 124 309 94ZM446 107 493 144 457 126 473 147 441 121ZM1026 76 1005 91 988 88 949 104 923 93 845 126 928 107 902 129 971 107 953 126 998 102 975 128 1015 104 1005 121Z"
          />
          <path
            fill="#fff5ca"
            d="M248 120 316 61 361 94 337 84 354 104 328 91 329 102 310 88 289 109 296 92ZM410 122 446 107 475 130 448 118 436 123 437 117ZM972 95 988 88 1005 91 1026 76 1069 102 1036 94 1046 105 1018 90 1017 98 1004 94 992 102 993 94Z"
          />
          <path
            fill="#653f68"
            opacity=".43"
            d="M229 156 305 94 273 137 302 124 196 185ZM1042 101 1124 130 1142 167 1074 129 1080 142Z"
          />
          <path
            d={peaks}
            fill="none"
            stroke="#ffecb2"
            strokeOpacity=".72"
            strokeWidth="1.6"
          />
          <path
            d="M403 93l84-4 139 2 70-8 174-3-158 6-28 10-126-3zM519 114l88-5 44 1-64 3zm222-15 106-4-27 3z"
            fill="#fff5b9"
            opacity=".76"
          />
          <path fill="url(#foothills)" d={foothills} />
          <path
            fill="#fa9673"
            d="m446 134 49 32 19-1 75 50-120-46 8 15-38-29ZM927 137 888 160 865 155 844 173 800 177 737 203 881 176 896 159Z"
          />
          <path
            fill="#623f61"
            d="M0 184Q82 164 198 213T417 227L547 244Q671 188 792 224T1018 190Q1100 153 1200 169V350H0Z"
          />
          <path d={peaks} fill="url(#mountain-haze)" />
          <rect width="1200" y="182" height="85" fill="url(#hanging-mist)" />
          <use
            href="#valley-ridge"
            transform="translate(-20 177) skewY(8) scale(.45 .65)"
            opacity=".61"
          />
          <use
            href="#valley-ridge"
            transform="translate(1200 175) skewY(-8) scale(-.49 .69)"
            opacity=".61"
          />
          <g>
            <path
              d="M306 239q79-29 144-12t145 9q83-14 150-5t160-25v84H306Z"
              fill="#774463"
            />
            <path
              d="M340 230q50-17 108-4t107 13q159-27 207-5l-35-3q-25-3-40 0l-102 10-56 1-87-14-64-5Z"
              fill="#ffbe77"
              opacity=".57"
            />
            <use
              href="#spera-chalet"
              transform="translate(413 225) scale(.81)"
            />
            <use
              href="#spera-chalet"
              transform="translate(447 231) scale(1.15)"
            />
            <use
              href="#spera-chalet"
              transform="translate(461 230) scale(.65)"
            />
            <use
              href="#spera-chalet"
              transform="translate(710 234) scale(.85)"
            />
            <use
              href="#spera-chalet"
              transform="translate(732 236) scale(1.26)"
            />
            <use
              href="#spera-chalet"
              transform="translate(758 236) scale(.71)"
            />
            <path d="M436 229v-29l3-10 3 10v29Z" fill="#8d5068" />
            <path d="M439 200v6" stroke="#ffea8d" strokeWidth="2" />
          </g>
          <rect width="1200" y="217" height="100" fill="url(#hanging-mist)" />
          <use
            href="#valley-ridge"
            transform="translate(110 241) skewY(2) scale(.78 .85)"
            opacity=".84"
          />
          <use href="#valley-ridge" transform="translate(0 193) skewY(12)" />
          <use
            href="#valley-ridge"
            transform="translate(1200 215) skewY(-8) scale(-1 1)"
          />
          <path
            fill="#27253e"
            d="M0 285 202 314 664 335 1093 303 1200 268V360H0Z"
          />
          <ellipse
            cx="660"
            cy="132"
            rx="467"
            ry="129"
            fill="url(#spera-sunshaft)"
            opacity=".49"
          />
          <path
            fill="url(#spera-rays)"
            opacity=".41"
            d="M616 119 283 247l42 8 315-129-206 107 88 20 126-125-54 155 78-12-7-129 77 124 44 3-103-148 307 82 35-5-328-84z"
          />
          <g fill="#27253e">
            <use href="#valley-pine" transform="translate(8 149) scale(2.6)" />
            <use
              href="#valley-pine"
              transform="translate(58 207) scale(1.55)"
            />
            <use href="#valley-pine" transform="translate(85 243)" />
            <use
              href="#valley-pine"
              transform="translate(1124 224) scale(1.36)"
            />
            <use
              href="#valley-pine"
              transform="translate(1161 182) scale(1.88)"
            />
            <use
              href="#valley-pine"
              transform="translate(1194 114) scale(2.8)"
            />
          </g>
        </svg>
      </div>
    </>
  )
})
