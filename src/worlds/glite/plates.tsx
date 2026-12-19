const ink = '#3f564b'
const sienna = '#93462f'
const gold = '#be873f'
const paper = '#fff8e2'

function Berry({ at }: { at: string }) {
  return (
    <g transform={at}>
      <path
        d="M0 11C-5 9-14-6-6-8Q0-11 7-8C14-5 5 10 0 11Z"
        fill="#c54934"
        stroke="#a33c28"
      />
      <path d="M-7-10-1-8 1-13 3-9 9-10 4-6-4-5Z" fill={ink} />
      <path d="M-5-4v1M1-3v1m-4 3v1m5 1v1" stroke="#ffe2ac" strokeWidth="1.5" />
    </g>
  )
}

function Saguaro({ at }: { at: string }) {
  return (
    <g transform={at}>
      <path
        d="M-7 0V-24Q-30-24-28-49C-28-56-18-56-18-49Q-18-34-7-35V-66C-7-78 8-78 8-66V-45Q19-45 18-56C18-65 29-65 29-56Q30-32 8-32V0Z"
        fill="#54846b"
        stroke={ink}
        strokeWidth="1.8"
      />
      <path
        d="M-2 0V-67M3-4V-67M-24-48Q-24-30-9-30M22-56Q24-40 11-39"
        stroke="#c5c77c"
        strokeWidth="1.2"
        fill="none"
      />
      <path d="M-4-72Q-17-82-4-77Q-2-90 2-78Q15-86 6-72Z" fill="#c54832" />
      <path
        d="M-7-56l-4-2m19 3 4-2M8-23l4-2M-7-7l-4-2M25-41l4 1"
        stroke={ink}
      />
    </g>
  )
}

const desert = (
  <>
    <circle cx="125" cy="47" r="27" fill="#f8bc59" />
    <path d="M29 75L57 57 72 68 95 47 124 71 144 62 160 72Z" fill="#da9562" />
    <path
      d="M80 67L95 47 98 61 102 56 124 71M50 68 57 57 60 65Z"
      fill="#bd6542"
    />
    <path d="M15 80Q34 62 93 70T188 77L157 92 66 97Z" fill="#efb66a" />
    <path d="M77 78Q145 54 181 75Q153 68 117 86Z" fill="#df8451" />
    <Saguaro at="translate(151 86) scale(.45)" />
    <path
      d="M19 96Q67 85 119 91T185 90Q166 109 100 110L31 105 53 101Z"
      fill="#e3a053"
    />
    <path
      d="M45 80Q96 66 125 75Q64 90 151 97L111 109Q45 94 108 76Q80 73 45 80Z"
      fill="#ffe3a4"
    />
    <Saguaro at="translate(64 98) scale(.96)" />
    <path
      d="M48 97Q34 72 20 80L34 89 15 85 38 99 51 100 53 83 45 90 42 74Z M143 101Q146 80 169 80L158 91 177 86 156 100Z"
      fill={ink}
    />
    <path d="M33 90 42 95 38 87M149 97L161 89" fill="none" stroke="#9bab76" />
    <path
      d="M86 25q6-2 9 3 2-7 9-7M106 12q4-1 7 2 2-4 6-4"
      fill="none"
      stroke={ink}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M57 100h11m61 1h9m-33 13h22M72 110h15m-49-3h11m92-1h11M33 66h7m57 6h8"
      stroke={sienna}
      opacity=".72"
    />
  </>
)

const plate = (
  <>
    <ellipse cx="101" cy="101" rx="72" ry="10" fill="#b58a55" opacity=".26" />
    <path
      d="M18 86Q32 111 100 111Q168 111 182 86"
      fill="#7caa9d"
      stroke={ink}
      strokeWidth="1.5"
    />
    <ellipse
      cx="100"
      cy="86"
      rx="82"
      ry="18"
      fill={paper}
      stroke={ink}
      strokeWidth="1.5"
    />
    <ellipse
      cx="100"
      cy="87"
      rx="73"
      ry="13.8"
      fill="#e8d7af"
      stroke={gold}
      strokeWidth="1.2"
    />
  </>
)
const dessert = (
  <>
    {plate}
    <path
      d="M44 38V84C47 102 153 102 156 84V38Z"
      fill="#bc5b3b"
      stroke={sienna}
      strokeWidth="2"
    />
    <path
      d="M45 45Q100 68 155 45V61Q105 85 45 61Z M45 72Q105 95 155 72V83Q99 105 45 83Z"
      fill="#e5984d"
    />
    <path d="M45 60Q100 82 155 60V67Q100 89 45 67Z" fill="#fff2cf" />
    <path
      d="M44 41V83Q52 93 66 92V44M144 44V89L156 84V43"
      fill="#8e3d20"
      opacity=".23"
    />
    <path
      d="M43 37Q41 59 49 58C54 59 53 49 59 51C65 53 60 66 69 66C76 66 72 55 78 55Q101 60 116 55C124 54 119 68 127 67C134 67 131 52 138 50C145 48 139 58 147 57Q158 55 157 37"
      fill="#fff1cf"
      stroke={sienna}
      strokeWidth="1.4"
    />
    <ellipse
      cx="100"
      cy="37"
      rx="57"
      ry="16"
      fill="#fff9e5"
      stroke={gold}
      strokeWidth="1.4"
    />
    <ellipse cx="100" cy="37" rx="47" ry="11" fill="#f5d8aa" />
    <path d="M62 38Q79 24 137 35Q119 27 97 43L70 41Z" fill={paper} />
    <Berry at="translate(112 23) rotate(13)" />
    <Berry at="translate(84 25) rotate(-24)" />
    <Berry at="translate(99 34) scale(1.12)" />
    <path
      d="M52 77l4 2m17 3h3m19 6h5m24-4h6m3-28h5m-52 5 3 2"
      fill="none"
      stroke="#bc6231"
      strokeWidth="2"
    />
    <path
      d="M165 25v16m-7-8h14M39 15v12m-5-6h10M51 6v7m-3-4h6"
      stroke={gold}
      strokeWidth="1.7"
    />
  </>
)

const slice = (
  <>
    {plate}
    <path
      d="M42 49 118 24 151 56V86L107 97 42 79Z"
      fill="#ce7642"
      stroke={sienna}
      strokeWidth="1.7"
    />
    <path d="M43 52 108 67 107 95 43 78Z" fill="#efb562" />
    <path
      d="M43 62 107 78 151 68V74L107 84 43 68Z"
      fill="#fff1ce"
      stroke="#b15437"
      strokeWidth="1"
    />
    <path
      d="M42 49 119 20Q145 31 152 52V60Q140 68 135 61L115 67Q106 70 103 64L70 56Q63 67 59 54Z"
      fill="#ffefca"
      stroke={sienna}
      strokeWidth="1.6"
    />
    <path
      d="M44 48 120 21Q140 29 151 51L109 60Z"
      fill="#fff9e5"
      stroke="#dda362"
    />
    <path d="M77 45 122 31 134 47 109 54Z" fill="#edc394" />
    <Berry at="translate(112 30) rotate(30) scale(1.32)" />
    <path d="M82 86l2 4-6 1zM64 89l5 2-4 3ZM155 85l6-1-2 4Z" fill="#c37732" />
    <path
      d="M54 32l-8-4m24-2-4-12m14 9 2-8m80 36 10-2m-16-10 8-7"
      stroke={gold}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </>
)

function Bean({ at }: { at: string }) {
  return (
    <g transform={at}>
      <ellipse rx="9" ry="5.8" fill="#8a4830" stroke="#542e20" />
      <path
        d="M-8 0C1-5-2 5 8 0"
        fill="none"
        stroke="#ecc184"
        strokeWidth="1.25"
      />
    </g>
  )
}

const beans = (
  <>
    <path
      d="M14 97Q52 84 132 92L185 102Q124 109 29 104Z"
      fill="#c79a5c"
      opacity=".37"
    />
    <g transform="rotate(-24 78 70)">
      <path
        d="M45 46C35 17 94 5 83 46"
        stroke={ink}
        strokeWidth="12"
        fill="none"
      />
      <path
        d="M45 46C35 17 94 5 83 46"
        stroke="#839d7c"
        strokeWidth="6"
        fill="none"
      />
      <path
        d="M33 41Q13 66 34 89L102 101V35Z"
        fill="#497468"
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M33 43Q19 62 29 76L96 81 94 40Z" fill="#7d9a76" />
      <path
        d="M35 51 89 46M28 73 87 76M34 80 90 85"
        stroke="#e9ce82"
        strokeWidth="2"
      />
      <ellipse
        cx="101"
        cy="68"
        rx="19"
        ry="34"
        fill="#fcdea2"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="102" cy="68" rx="14" ry="28" fill="#472d28" />
      <path
        d="M43 49 75 46"
        stroke="#fff4c6"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Bean at="translate(98 57) rotate(-65)" />
      <Bean at="translate(106 69) rotate(-50)" />
      <Bean at="translate(99 82) rotate(10)" />
    </g>
    <Bean at="translate(121 71) rotate(32)" />
    <Bean at="translate(134 91) rotate(15)" />
    <Bean at="translate(112 95) rotate(-12)" />
    <Bean at="translate(151 83) rotate(-43)" />
    <Bean at="translate(169 98)" />
    <path
      d="M150 61q17 1 24 18m-114 32h56m26-10h8"
      stroke={gold}
      strokeWidth="1.3"
      fill="none"
    />
  </>
)

const rain = (
  <>
    <path
      d="M17 56Q10 40 40 41Q55 17 74 38L63 51ZM114 33Q120 5 146 18Q163 19 164 34Q190 32 191 51L130 52Z"
      fill="#b7c7bd"
    />
    <path
      d="M20 66 14 77M40 55 35 66M39 82 32 94M78 15 75 22M155 12 151 20M182 62 176 76M159 84 155 94M55 100 51 108M128 79 124 89M166 56 161 66M57 17 53 25"
      stroke="#709493"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <ellipse cx="104" cy="111" rx="50" ry="4" fill="#bbcfca" />
    <g transform="rotate(12 100 61)">
      <path
        d="M100 13V94C100 111 121 111 121 95"
        stroke={ink}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M38 70Q44 25 100 20Q156 25 162 70Q150 55 136 68Q122 55 100 69Q79 55 64 68Q49 55 38 70Z"
        fill="#b95437"
        stroke={sienna}
        strokeWidth="2"
      />
      <path
        d="M64 68Q69 29 100 20Q131 29 136 68Q121 55 100 69Q79 55 64 68Z"
        fill="#efac4c"
      />
      <path d="M100 20V69Q121 55 136 68Q132 29 100 20Z" fill="#db7542" />
      <path
        d="M58 43Q70 30 86 28"
        stroke="#fff5cf"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  </>
)

const ice = (
  <>
    <path
      d="M15 88Q46 78 62 74L162 71 190 84 146 100 80 104 24 96Z"
      fill="#b0d0c3"
    />
    <path
      d="M22 54 72 37 99 58 87 94 34 86Z"
      fill="#76aca8"
      stroke={ink}
      strokeWidth="1.6"
    />
    <path
      d="M22 54 67 64 72 54 82 61 99 58 72 37Z"
      fill="#f8fff1"
      stroke={ink}
      strokeWidth="1.4"
    />
    <path d="M67 64 72 54 82 61 99 58 87 94 74 88Z" fill="#46878a" />
    <path
      d="M116 58 150 34 181 47 169 82 130 92Z"
      fill="#8bc2b8"
      stroke={ink}
      strokeWidth="1.6"
    />
    <path
      d="M116 58 112 45 150 34 181 47 142 64Z"
      fill="#efffef"
      stroke={ink}
      strokeWidth="1.6"
    />
    <path d="M116 58 142 64 130 92Z" fill="#467881" />
    <path
      d="M89 36 77 18M104 29 109 9M123 29 138 17"
      stroke={gold}
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M98 47 101 34 110 41ZM103 77 109 62 116 77Z"
      fill="#9cc6bc"
      stroke={ink}
    />
    <path
      d="M38 71l8-9m-2 18 12-14m92 10 9-15m1 12 9-13M39 100h22m38 9h26m15-10h12"
      stroke="#fbfff1"
      strokeWidth="2.2"
    />
    <path
      d="M52 106h41m59-11h18M15 78h11M3 84h13M113 98h22"
      stroke={ink}
      fill="none"
    />
  </>
)

export const plates = { desert, dessert, slice, beans, rain, ice }
