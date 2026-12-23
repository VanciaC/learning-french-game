import './QuantityPicker.css'

type QuantityPickerProps = {
  quantity: number
  max: number
  onChange: (quantity: number) => void
}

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
    </div>
  )
}

export default QuantityPicker