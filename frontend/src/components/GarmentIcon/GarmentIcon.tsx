import { getColor } from '../../shop/colors'
import type { Garment } from '../../types/Sewing'
import './GarmentIcon.css'

/** L'ordre des colonnes et des lignes dans les images de assets/sewing. */
const COLUMNS = [
  'scrunchie', 'scarf', 'beanie', 'collar', 'tote', 'skirt',
  'cardigan', 'shirt', 'dress', 'coat', 'blanket', 'cushion',
]
const ROWS = ['cotton', 'linen', 'merino', 'silk']

function toPercent(position: number, count: number): string {
  return `${(position / (count - 1)) * 100}%`
}

type GarmentIconProps = {
  garment: Garment
}

function GarmentIcon({ garment }: GarmentIconProps) {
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
    </span>
  )
}

export default GarmentIcon
