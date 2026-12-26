import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { register } from '../api/auth'
import ConfirmationNotice from '../components/ConfirmationNotice/ConfirmationNotice'
import EntranceForm from '../components/EntranceForm/EntranceForm'
import NewPassword from '../components/NewPassword/NewPassword'

function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [isRegistered, setIsRegistered] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit() {
    await register(email, password)
    setIsRegistered(true)
  }

  if (isRegistered) {
    return (
      <ConfirmationNotice
        email={email}
        talk="Ton compte est créé, et un mail vient de partir. Clique sur son lien, et tu pourras te connecter."
        onLeave={() => navigate('/login')}
      />
    )
  }

  return (
    <EntranceForm
      title="Bienvenue !"
      talk="Un email, un mot de passe, et je t’ouvre la porte du village."
      action="Créer mon compte"
      isBlocked={password !== confirmation}
      onSubmit={handleSubmit}
      links={
        <>
          <Link to="/">Retour</Link>
          <Link to="/login">J’ai déjà un compte</Link>
        </>
      }
    >
      <label>
        Email
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <NewPassword
        label="Mot de passe"
        password={password}
        confirmation={confirmation}
        onPasswordChange={setPassword}
        onConfirmationChange={setConfirmation}
      />
    </EntranceForm>
  )
}

export default RegisterPage
