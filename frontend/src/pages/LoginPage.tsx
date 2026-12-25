import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import EntranceForm from '../components/EntranceForm/EntranceForm'
import PasswordField from '../components/PasswordField/PasswordField'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { signIn } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit() {
    await signIn(email, password)
    navigate('/')
  }

  return (
    <EntranceForm
      title="Te revoilà !"
      talk="Ton atelier t’attend, et j’ai gardé tes bobines au chaud."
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
    </EntranceForm>
  )
}

export default LoginPage
