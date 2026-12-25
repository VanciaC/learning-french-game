import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { register } from '../api/auth'
import Entrance from '../components/Entrance/Entrance'
 
function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
 
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setLoading(true)
 
    try {
      await register(email, password)
      navigate('/login')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }
 
  return (
    <Entrance>
      <form onSubmit={handleSubmit}>
        <h2>Créer mon compte</h2>

        <p>
          <label htmlFor="email">Email</label>{' '}
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </p>

        <p>
          <label htmlFor="password">Mot de passe (8 caractères minimum)</label>{' '}
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </p>

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Création...' : "S'inscrire"}
        </button>
      </form>
    </Entrance>
  )
}
 
export default RegisterPage
 