import { useId, useState, type FormEvent } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { BLANK_COPY, countWords, deleteDraft, MAX_ESSAY_LENGTH, readDraft, saveDraft } from '../../exercises/essay'
import ConfirmButton from '../ConfirmButton/ConfirmButton'
import './EssayEditor.css'

type EssayEditorProps = {
  exerciseId: number
  minWords: number
  busy: boolean
  onAnswer: (answer: string) => void
}

/** La feuille d'examen : on y écrit seul, sans aide ni correction. */
function EssayEditor({ exerciseId, minWords, busy, onAnswer }: EssayEditorProps) {
  const id = useId()
  const playerId = useAuth().user?.id ?? 0
  const [text, setText] = useState(() => readDraft(playerId, exerciseId))
  const words = countWords(text)
  const isLongEnough = words >= minWords

  function write(value: string) {
    setText(value)
    saveDraft(playerId, exerciseId, value)
  }

  function hand(answer: string) {
    deleteDraft(playerId, exerciseId)
    onAnswer(answer)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (words > 0) hand(text.trim())
  }

  return (
    <form className="essay-editor" onSubmit={submit}>
      <label htmlFor={id}>
        Écris ton essai sans aide, en {minWords} mots au moins. La correction arrive à la fin de l’examen.
      </label>
      <textarea
        id={id}
        rows={10}
        lang="fr"
        spellCheck={false}
        maxLength={MAX_ESSAY_LENGTH}
        value={text}
        onChange={({ target }) => write(target.value)}
      />

      <div className="essay-length">
        <progress aria-label="Longueur de l’essai" value={Math.min(words, minWords)} max={minWords} />
        <p className={isLongEnough ? 'essay-long-enough' : undefined}>{words} / {minWords} mots{isLongEnough && ' ✓'}</p>
      </div>
      <p className="essay-saved">Ton brouillon est gardé sur cet appareil : tu peux faire une pause.</p>

      <button type="submit" className="main-button" disabled={busy || words === 0}>Rendre ma copie</button>
      <ConfirmButton
        label="Pas d’essai aujourd’hui"
        confirmLabel="Rendre une copie blanche"
        warning="Tu passes à l’oral. L’essai vaut la moitié de la production écrite : ces points seront perdus."
        isQuiet
        disabled={busy}
        onConfirm={() => hand(BLANK_COPY)}
      />
    </form>
  )
}

export default EssayEditor
