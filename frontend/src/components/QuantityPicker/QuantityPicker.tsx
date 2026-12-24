import './QuantityPicker.css'

type QuantityPickerProps = {
  quantity: number
  max: number
  onChange: (quantity: number) => void
}

/** Pour ne pas cliquer cinquante fois quand on remplit son bocal. */
const BIG_STEP = 10

function QuantityPicker({ quantity, max, onChange }: QuantityPickerProps) {
  return (
    <div className="quantity-picker">
      <button
        type="button"
        aria-label="Une de moins"
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
      >
        −
      </button>
      <output>{quantity}</output>
      <button
        type="button"
        aria-label="Une de plus"
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
      >
        +
      </button>
      {max > BIG_STEP && (
        <button
          type="button"
          className="quantity-big-step"
          aria-label="Dix de plus"
          disabled={quantity >= max}
          onClick={() => onChange(Math.min(max, quantity + BIG_STEP))}
        >
          +{BIG_STEP}
        </button>
      )}
    </div>
  )
}

export default QuantityPicker