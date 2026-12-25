import { useId, useState, type FormEvent } from 'react'
import './OpenAnswer.css'

/** La même limite que dans l'API. */
const MAX_LENGTH = 500

type OpenAnswerProps = {
  ideasNeeded: number
  busy: boolean
  onAnswer: (answer: string) => void
}

/** Une réponse à rédiger, avec ses propres mots. */
function OpenAnswer({ ideasNeeded, busy, onAnswer }: OpenAnswerProps) {
  const id = useId()
  const [text, setText] = useState('')
  const isEmpty = text.trim() === ''

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!isEmpty) onAnswer(text.trim())
  }

  return (
    <form className="open-answer" onSubmit={submit}>
      <label htmlFor={id}>
        Réponds avec tes mots, en une ou deux phrases.
        {ideasNeeded > 1 && ` On attend ${ideasNeeded} idées.`}
      </label>
      <textarea id={id} rows={4} maxLength={MAX_LENGTH} value={text} onChange={({ target }) => setText(target.value)} />
      <button type="submit" className="main-button" disabled={busy || isEmpty}>Valider ma réponse</button>
    </form>
  )
}

export default OpenAnswer
