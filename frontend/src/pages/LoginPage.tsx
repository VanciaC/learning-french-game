import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import EntranceForm from '../components/EntranceForm/EntranceForm'
import PasswordField from '../components/PasswordField/PasswordField'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()

  async function handleSubmit() {
    await signIn(email, password)
    navigate('/')
  }

  return (
    <EntranceForm
      title="Te revoilà !"
      talk={state?.hasNewPassword
        ? 'C’est fait ! Entre avec ton nouveau mot de passe.'
        : 'Ton atelier t’attend, et j’ai gardé tes bobines au chaud.'}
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
