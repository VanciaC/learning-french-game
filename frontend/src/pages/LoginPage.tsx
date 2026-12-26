import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { UnconfirmedEmailError } from '../api/auth'
import { useAuth } from '../auth/AuthContext'
import ConfirmationNotice from '../components/ConfirmationNotice/ConfirmationNotice'
import EntranceForm from '../components/EntranceForm/EntranceForm'
import PasswordField from '../components/PasswordField/PasswordField'

function getTalk(state: { hasNewPassword?: boolean; isConfirmed?: boolean } | null): string {
  if (state?.isConfirmed) return 'Ton compte est bien créé et confirmé. Connecte-toi !'
  if (state?.hasNewPassword) return 'C’est fait ! Entre avec ton nouveau mot de passe.'
  return 'Ton atelier t’attend, et j’ai gardé tes bobines au chaud.'
}

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isUnconfirmed, setIsUnconfirmed] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()

  async function handleSubmit() {
    try {
      await signIn(email, password)
      navigate('/')
    } catch (error) {
      if (!(error instanceof UnconfirmedEmailError)) throw error
      setIsUnconfirmed(true)
    }
  }

  if (isUnconfirmed) {
    return (
      <ConfirmationNotice
        email={email}
        talk="Ton compte attend sa confirmation. Clique sur le lien du mail, ou demande-m’en un autre."
        onLeave={() => setIsUnconfirmed(false)}
      />
    )
  }

  return (
    <EntranceForm
      title={state?.isConfirmed ? 'Bienvenue !' : 'Te revoilà !'}
      talk={getTalk(state)}
      action="Se connecter"
      onSubmit={handleSubmit}
      links={
        <>
          <Link to="/">Retour</Link>
          <Link to="/register">S’inscrire</Link>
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
      <PasswordField label="Mot de passe" value={password} autoComplete="current-password" onChange={setPassword} />
      <Link className="entrance-link entrance-forgot" to="/mot-de-passe-oublie">Mot de passe oublié ?</Link>
    </EntranceForm>
  )
}

export default LoginPage
