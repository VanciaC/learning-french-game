import { useState } from 'react'
import { askConfirmationMail } from '../../api/confirmation'
import EntranceForm from '../EntranceForm/EntranceForm'

type ConfirmationNoticeProps = {
  email: string
  /** Ce que Lucette dit avant qu'on redemande le mail. */
  talk: string
  onLeave: () => void
}

/** Le compte existe, mais il attend son lien : après l'inscription, ou à une connexion trop tôt. */
function ConfirmationNotice({ email, talk, onLeave }: ConfirmationNoticeProps) {
  const [isSentAgain, setIsSentAgain] = useState(false)

  async function handleSubmit() {
    await askConfirmationMail(email)
    setIsSentAgain(true)
  }

  return (
    <EntranceForm
      title="Presque fini !"
      talk={isSentAgain ? 'C’est reparti ! S’il n’arrive pas, regarde dans les indésirables, ou attends un quart d’heure.' : talk}
      action="Renvoyer le mail"
      onSubmit={handleSubmit}
      links={<button type="button" className="entrance-link" onClick={onLeave}>Aller à la connexion</button>}
    >
      <p>Ton adresse : <strong className="entrance-email">{email}</strong></p>
    </EntranceForm>
  )
}

export default ConfirmationNotice
