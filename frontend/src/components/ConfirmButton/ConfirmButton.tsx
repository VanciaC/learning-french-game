import { useState } from 'react'
import './ConfirmButton.css'

type ConfirmButtonProps = {
  label: string
  confirmLabel: string
  /** Ce qui va se passer, à lire avant de confirmer. */
  warning?: string
  /** Un geste qu'on ne met pas en avant. */
  isQuiet?: boolean
  disabled: boolean
  onConfirm: () => void
}

/** Un bouton qui demande « tu es sûre ? » avant un geste définitif. */
function ConfirmButton({ label, confirmLabel, warning, isQuiet = false, disabled, onConfirm }: ConfirmButtonProps) {
  const [isConfirming, setConfirming] = useState(false)

  if (!isConfirming) {
    return (
      <button
        type="button"
        className={isQuiet ? 'confirm-button confirm-quiet' : 'confirm-button'}
        disabled={disabled}
        onClick={() => setConfirming(true)}
      >
        {label}
      </button>
    )
  }

  return (
    <div className="confirm-choice">
      {warning && <p>{warning}</p>}
      <button type="button" className="confirm-button" disabled={disabled} onClick={onConfirm}>{confirmLabel}</button>
      <button type="button" className="confirm-button confirm-quiet" onClick={() => setConfirming(false)}>Garder</button>
    </div>
  )
}

export default ConfirmButton
