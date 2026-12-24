import type { Garment, Pattern } from '../../types/Sewing'
import GarmentIcon from '../GarmentIcon/GarmentIcon'
import './PatternPicker.css'

type PatternPickerProps = {
  patterns: Pattern[]
  garment: Garment
  /** Dit ce qui empêche de coudre un modèle, ou null si tout est prêt. */
  findObstacle: (pattern: Pattern) => string | null
  onSelect: (code: string) => void
}

function PatternPicker({ patterns, garment, findObstacle, onSelect }: PatternPickerProps) {
  return (
    <ul className="pattern-picker">
      {patterns.map((pattern) => {
        const { code, name } = pattern
        const obstacle = findObstacle(pattern)

        return (
          <li key={code}>
            <button
              type="button"
              className={obstacle ? 'pattern-unavailable' : undefined}
              aria-label={name}
              aria-pressed={code === garment.pattern}
              title={obstacle ? `${name} (${obstacle})` : name}
              onClick={() => onSelect(code)}
            >
              <GarmentIcon garment={{ ...garment, pattern: code }} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default PatternPicker
