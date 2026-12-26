import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { confirmEmail } from '../api/confirmation'
import EntranceForm from '../components/EntranceForm/EntranceForm'

/** La page qu'ouvre le lien du mail. Il n'y a rien à remplir : elle confirme, puis mène à la connexion. */
function ConfirmEmailPage() {
  const { pathname, search } = useLocation()
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    confirmEmail(pathname + search)
      .then(() => navigate('/login', { replace: true, state: { isConfirmed: true } }))
      .catch((err: Error) => setError(err.message))
  }, [pathname, search, navigate])

  if (!error) return <p>Chargement...</p>

  return (
    <EntranceForm
      title="Ce lien ne marche pas"
      talk={error}
      action="Aller à la connexion"
      onSubmit={async () => navigate('/login')}
      links={null}
    />
  )
}

export default ConfirmEmailPage
