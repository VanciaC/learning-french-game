import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { changePassword } from '../api/password'
import EntranceForm from '../components/EntranceForm/EntranceForm'
import NewPassword from '../components/NewPassword/NewPassword'

/** La page qu'ouvre le lien du mail. */
function ResetPasswordPage() {
  const { token = '' } = useParams()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const navigate = useNavigate()

  async function handleSubmit() {
    await changePassword(token, password)
    navigate('/login', { state: { hasNewPassword: true } })
  }

  return (
    <EntranceForm
      title="Une clé toute neuve"
      talk="Choisis ton nouveau mot de passe, et on n’en parle plus."
      action="Enregistrer"
      isBlocked={password !== confirmation}
      onSubmit={handleSubmit}
      links={
        <>
          <Link to="/login">Retour</Link>
          <Link to="/mot-de-passe-oublie">Demander un autre lien</Link>
        </>
      }
    >
      <NewPassword
        label="Nouveau mot de passe"
        password={password}
        confirmation={confirmation}
        onPasswordChange={setPassword}
        onConfirmationChange={setConfirmation}
      />
    </EntranceForm>
  )
}

export default ResetPasswordPage
