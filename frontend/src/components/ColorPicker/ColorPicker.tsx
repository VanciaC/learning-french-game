import { COLORS, type ColorCode } from '../../shop/colors'
import type { Material } from '../../types/Material'
import './ColorPicker.css'

type ColorPickerProps = {
  stock: Material['stock']
  selectedCode: ColorCode
  onSelect: (code: ColorCode) => void
}

function ColorPicker({ stock, selectedCode, onSelect }: ColorPickerProps) {
  return (
    <ul className="color-picker">
      {COLORS.map(({ code, name, hex }) => {
        const quantity = stock[code] ?? 0

        return (
          <li key={code}>
            <button
              type="button"
              aria-label={`${name}, ${quantity} en stock`}
              aria-pressed={code === selectedCode}
              title={name}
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