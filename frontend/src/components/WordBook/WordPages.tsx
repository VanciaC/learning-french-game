import { useState } from 'react'
import { findExpression } from '../../notebook/highlight'
import { useNotebook } from '../../notebook/NotebookContext'
import type { SavedWord } from '../../types/SavedWord'
import { getPlace } from '../../village/places'
import ConfirmButton from '../ConfirmButton/ConfirmButton'

type WordPagesProps = {
  word: SavedWord
  /** Le mot reste à revoir : on passe au suivant. */
  onReview: () => void
}

const DATE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })

/** Une double page : à gauche le mot, à droite sa définition, cachée sous un rabat pour se tester. */
function WordPages({ word, onReview }: WordPagesProps) {
  const { update, remove } = useNotebook()
  const [isRevealed, setIsRevealed] = useState(false)
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const { text, nature, context, place, savedAt, definition, known } = word
  const [before, found, after] = findExpression(context ?? '', text)

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setBusy(false)
    }
  }

  function saveDraft() {
    run(async () => {
      await update({ ...word, definition: draft ?? '' })
      setDraft(null)
    })
  }

  function review() {
    run(async () => {
      if (known) await update({ ...word, known: false })
      onReview()
    })
  }

  function renderDefinition() {
    if (!isRevealed) {
      return (
        <button type="button" className="word-flap" onClick={() => setIsRevealed(true)}>
          <span>Tu t’en souviens ?</span>
          <small>Soulève le rabat pour vérifier</small>
        </button>
      )
    }

    if (draft !== null) {
      return (
        <div className="word-draft">
          <textarea aria-label="Ma définition" autoFocus rows={5} maxLength={600} value={draft} onChange={(event) => setDraft(event.target.value)} />
          <button type="button" disabled={busy} onClick={saveDraft}>Enregistrer</button>
          <button type="button" className="word-quiet" onClick={() => setDraft(null)}>Annuler</button>
        </div>
      )
    }

    return (
      <>
        <p className="word-definition">{definition || 'Pas encore de définition. Écris la tienne !'}</p>
        <div className="word-verdict">
          {!known && <button type="button" disabled={busy} onClick={() => run(() => update({ ...word, known: true }))}>Je le sais</button>}
          <button type="button" className="word-quiet" disabled={busy} onClick={review}>À revoir</button>
        </div>
        <div className="word-edit">
          <button type="button" onClick={() => setDraft(definition)}>Modifier</button>
          <ConfirmButton label="Retirer" confirmLabel="Retirer ce mot" isQuiet disabled={busy} onConfirm={() => run(() => remove(word.id))} />
        </div>
      </>
    )
  }

  return (
    <div className="word-pages">
      <section className="word-page">
        {known && <p className="word-stamp">Su !</p>}
        <h3>{text}</h3>
        {nature && <p className="word-nature">{nature}</p>}
        {context && <blockquote>{before}<mark>{found}</mark>{after}</blockquote>}
        <p className="word-origin">{place ? `${getPlace(place).name}, le` : 'Noté le'} {DATE.format(new Date(savedAt))}</p>
      </section>
      <section className="word-page" aria-label="Définition" aria-live="polite">
        {renderDefinition()}
        {error && <p role="alert">{error}</p>}
      </section>
    </div>
  )
}

export default WordPages
