import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { askNewPassword } from '../api/password'
import EntranceForm from '../components/EntranceForm/EntranceForm'

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isSent, setIsSent] = useState(false)
  const navigate = useNavigate()

  if (isSent) {
    return (
      <EntranceForm
        key="sent"
        title="C’est parti !"
        talk="Si un compte existe avec cet email, le lien arrive dans quelques minutes. Pense à regarder dans les indésirables."
        action="Revenir à la connexion"
        onSubmit={async () => navigate('/login')}
        links={<button type="button" className="entrance-link" onClick={() => setIsSent(false)}>Changer d’email</button>}
      />
    )
  }

  async function handleSubmit() {
    await askNewPassword(email)
    setIsSent(true)
  }

  return (
    <EntranceForm
      key="ask"
      title="Clé perdue ?"
      talk="Donne-moi ton email : je t’envoie un lien pour choisir un nouveau mot de passe."
      action="Recevoir le lien"
      onSubmit={handleSubmit}
      links={<Link to="/login">Retour</Link>}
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
    </EntranceForm>
  )
}

export default ForgotPasswordPage
