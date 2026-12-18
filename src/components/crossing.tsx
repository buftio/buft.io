export function Crossing() {
  return (
    <div aria-hidden="true" className="crossing">
      <i className="crossing-glow">
        <b className="crossing-rings" />
      </i>
      <svg
        className="crossing-art"
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        focusable="false"
      >
        <g className="crossing-yarn">
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M-20 ${430 + 35 * i} C285 ${530 + 20 * i} 320 ${115 - 12 * i} 560 ${280 + 4 * i} S870 ${375 + 28 * i} 1020 ${110 + 37 * i}`}
              pathLength={1}
              className={i === 0 ? 'crossing-knot' : undefined}
            />
          ))}
        </g>
        <g className="crossing-city">
          <path d="M0 385H88V285H151V355H178V246H226V405H286V313H349V403H384V361H462V452H552V339H626V375H680V255H703V226H740V255H763V333H815V251H855V357H884V328H974V405H1000V600H0Z" />
          <path
            d="M100 307h42m-42 22h42m46-61h29m-29 19h29m85 48h41m229 26h41m80-86h65m-65 21h65m-65 21h65m64-47h32m-32 18h32m47 64h70"
            fill="none"
            stroke="#ffde93"
            strokeWidth="6"
            strokeDasharray="5 6"
          />
        </g>
      </svg>
    </div>
  )
}
