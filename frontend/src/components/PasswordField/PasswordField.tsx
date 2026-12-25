import { useId, useState } from 'react'
import './PasswordField.css'

type PasswordFieldProps = {
  label: string
  value: string
  autoComplete: 'current-password' | 'new-password'
  minLength?: number
  onChange: (value: string) => void
}

function PasswordField({ label, value, autoComplete, minLength, onChange }: PasswordFieldProps) {
  const id = useId()
  const [isShown, setIsShown] = useState(false)

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className="password-field">
        <input
          id={id}
          type={isShown ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          aria-label={`${isShown ? 'Cacher' : 'Voir'} : ${label}`}
          onClick={() => setIsShown(!isShown)}
        >
          {isShown ? 'Cacher' : 'Voir'}
        </button>
      </div>
    </div>
  )
}

export default PasswordField
