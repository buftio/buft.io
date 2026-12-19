import { PropSprite } from '../../cameos/microscope/prop-sprite'
import { Visitor } from '../../cameos/microscope/observer'

export function YarnCart() {
  return (
    <>
      <g className="e-wagon">
        <ellipse cx="94" cy="117" rx="54" ry="8" fill="#170b22" opacity=".58" />
        <g transform="translate(94 67)">
          <g className="e-wind">
            <circle className="e-spool" r="31" fill="#8f1757" />
            <PropSprite name="wool" x={-37} y={-37} size={74} />
          </g>
        </g>
        <PropSprite name="wagon" x={42} y={43} size={104} />
        {[71, 116].map((x) => (
          <g key={x} transform={'translate(' + x + ' 107)'}>
            <g className="e-cart-wheel">
              <PropSprite name="wheel" x={-14} y={-14} size={28} />
            </g>
          </g>
        ))}
      </g>
      <g className="e-feed">
        <path d="M0 80C33 68 56 22 88 34" stroke="#600f45" strokeWidth="5.4" />
        <path d="M0 80C33 68 56 22 88 34" stroke="#ff349c" strokeWidth="3.6" />
        <path d="M0 79C33 67 56 21 88 33" stroke="#ffc1c9" strokeWidth="1.1" />
      </g>
      <g transform="translate(28 91)">
        <ellipse cx="-2" cy="24" rx="26" ry="6" fill="#180c29" opacity=".7" />
        <g className="e-apprentice">
          <path d="M10 6Q28 -4 25-13" stroke="#391d63" strokeWidth="8" />
          <circle cx="25" cy="-13" r="4.4" fill="#ffcf74" />
          <Visitor blink="e-weaver-eyes" />
        </g>
      </g>
    </>
  )
}
