import PasswordField from '../PasswordField/PasswordField'
import './NewPassword.css'

const MIN_LENGTH = 8

type NewPasswordProps = {
  label: string
  password: string
  confirmation: string
  onPasswordChange: (password: string) => void
  onConfirmationChange: (confirmation: string) => void
}

/** Un mot de passe à choisir, écrit deux fois : une faute de frappe se voit avant d'envoyer. */
function NewPassword({ label, password, confirmation, onPasswordChange, onConfirmationChange }: NewPasswordProps) {
  const isSame = password === confirmation
  const state = confirmation && (isSame ? 'same' : 'different')

  return (
    <>
      <PasswordField
        label={`${label} (${MIN_LENGTH} caractères minimum)`}
        value={password}
        autoComplete="new-password"
        minLength={MIN_LENGTH}
        onChange={onPasswordChange}
      />
      <div>
        <PasswordField
          label="Confirme ton mot de passe"
          value={confirmation}
          autoComplete="new-password"
          onChange={onConfirmationChange}
        />
        <p className={`password-check ${state}`} aria-live="polite">
          {!state && 'Pour être sûr qu’il n’y a pas de faute de frappe.'}
          {state === 'same' && '✓ Les deux sont identiques.'}
          {state === 'different' && 'Les deux mots de passe sont différents.'}
        </p>
      </div>
    </>
  )
}

export default NewPassword
