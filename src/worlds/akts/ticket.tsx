import { ChevronDown } from 'lucide-react'
import { type RugDesign, colorsFor } from '../../components/marketdata/design'
import { workshopCosts } from './estimate'

export function PriceTag({ design }: { design: RugDesign }) {
  const { stitches, yarns, yarn, weaving, freight, total } =
    workshopCosts(design)
  return (
    <details className="loom-ticket">
      <summary>
        <span className="loom-stitches">
          {stitches} stitches · {yarns}&nbsp;{yarns === 1 ? 'yarn' : 'yarns'}
        </span>
        <span className="loom-amount">
          <b key={total}>{total.toFixed(2)}</b> credits
        </span>
        <span className="loom-swatches" aria-hidden>
          {colorsFor(design).map((color, i) => (
            <i
              style={{
                backgroundColor: color,
                opacity: design.pixels.includes(i) ? 1 : 0.15,
              }}
              key={color}
            />
          ))}
          <ChevronDown size={14} />
        </span>
      </summary>
      <dl>
        <dt>Yarn</dt>
        <dd>{yarn.toFixed(2)}</dd>
        <dt>Weaving</dt>
        <dd>{weaving.toFixed(2)}</dd>
        <dt>Delivery</dt>
        <dd>{freight.toFixed(2)}</dd>
      </dl>
    </details>
  )
}
