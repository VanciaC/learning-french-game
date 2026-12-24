import { COLORS, type ColorCode } from '../../shop/colors'
import type { Material } from '../../types/Material'
import './ColorPicker.css'

type ColorPickerProps = {
  stock: Material['stock']
  selectedCode: ColorCode | null
  /** Grise les couleurs dont le stock est plus petit. Sans valeur, rien n'est grisé. */
  needed?: number
  onSelect: (code: ColorCode) => void
}

function ColorPicker({ stock, selectedCode, needed = 0, onSelect }: ColorPickerProps) {
  return (
    <ul className="color-picker">
      {COLORS.map(({ code, name, hex }) => {
        const quantity = stock[code] ?? 0
        const isMissing = quantity < needed

        return (
          <li key={code}>
            <button
              type="button"
              className={isMissing ? 'color-missing' : undefined}
              aria-label={`${name}, ${quantity} en stock`}
              aria-pressed={code === selectedCode}
              title={isMissing ? `${name} (il en faut ${needed})` : name}
              onClick={() => onSelect(code)}
              style={{ backgroundColor: hex }}
            >
              {quantity > 0 && <span>{quantity}</span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default ColorPicker
