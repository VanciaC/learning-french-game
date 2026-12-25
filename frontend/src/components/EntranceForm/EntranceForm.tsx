import { useState, type ReactNode, type SubmitEvent } from 'react'
import { GUIDE } from '../../tutorial/guide'
import Entrance from '../Entrance/Entrance'
import './EntranceForm.css'

type EntranceFormProps = {
  title: string
  /** Ce que Lucette dit pour accueillir. */
  talk: string
  action: string
  /** Ce qui empêche d'envoyer pour l'instant, s'il y a quelque chose. */
  isBlocked?: boolean
  /** Peut échouer : son message s'affiche alors au-dessus du bouton. */
  onSubmit: () => Promise<void>
  /** Les liens du bas. */
  links: ReactNode
  children?: ReactNode
}

/** Le cadre commun à toutes les pages d'avant le jeu : Lucette, les champs, un bouton et des liens. */
function EntranceForm({ title, talk, action, isBlocked = false, onSubmit, links, children }: EntranceFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsBusy(true)

    try {
      await onSubmit()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <Entrance>
      <form className="entrance-form" onSubmit={handleSubmit}>
        <div className="entrance-guide">
          <img src={GUIDE.portrait} alt={`${GUIDE.name}, la ${GUIDE.job}`} />
          <div>
            <h2>{title}</h2>
            <p>{talk}</p>
          </div>
        </div>

        {children}

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={isBusy || isBlocked}>{isBusy ? 'Un instant…' : action}</button>

        <nav className="entrance-links" aria-label="Autres choix">{links}</nav>
      </form>
    </Entrance>
  )
}

export default EntranceForm
