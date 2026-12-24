import { getColor } from '../../shop/colors'
import type { Garment } from '../../types/Sewing'
import type { Flaw } from '../../workshop/flaws'
import type { SewingStep } from '../../workshop/steps'
import './GarmentIcon.css'

/** L'ordre des colonnes et des lignes dans les images de assets/sewing. */
const COLUMNS = [
  'scrunchie', 'scarf', 'beanie', 'collar', 'tote', 'skirt',
  'cardigan', 'shirt', 'dress', 'coat', 'blanket', 'cushion',
]
const ROWS = ['cotton', 'linen', 'merino', 'silk']
/** Deux lignes par étape dans garment-flaws.png : petit défaut, puis gros défaut. */
const FLAW_STEPS: SewingStep[] = [
  'cutting', 'stitching', 'knitting', 'embroidery', 'buttons', 'ironing', 'weaving',
]

function toPercent(position: number, count: number): string {
  return `${(position / (count - 1)) * 100}%`
}

function getFlawRow(step: SewingStep, isBig: boolean): string {
  return toPercent(FLAW_STEPS.indexOf(step) * 2 + (isBig ? 1 : 0), FLAW_STEPS.length * 2)
}

type GarmentIconProps = {
  garment: Garment
  flaws?: Flaw[]
}

function GarmentIcon({ garment, flaws = [] }: GarmentIconProps) {
  const column = toPercent(COLUMNS.indexOf(garment.pattern), COLUMNS.length)
  const row = toPercent(ROWS.indexOf(garment.fabric), ROWS.length)

  const layers = [
    { part: 'main', color: garment.color },
    { part: 'accent', color: garment.accentColor ?? garment.color },
    { part: 'thread', color: garment.threadColor },
    { part: 'button', color: garment.buttonColor ?? 'mustard' },
  ]

  return (
    <span className="garment-icon" aria-hidden="true">
      {layers.map(({ part, color }) => (
        <span
          key={part}
          className={`garment-layer garment-${part}`}
          style={{ backgroundColor: getColor(color).hex, maskPosition: `${column} 0` }}
        />
      ))}
      <span className="garment-layer garment-shade" style={{ backgroundPosition: `${column} ${row}` }} />
      {flaws.map(({ step, isBig }) => (
        <span
          key={step}
          className="garment-layer garment-flaw"
          style={{ backgroundPosition: `${column} ${getFlawRow(step, isBig)}` }}
        />
      ))}
    </span>
  )
}

export default GarmentIcon
