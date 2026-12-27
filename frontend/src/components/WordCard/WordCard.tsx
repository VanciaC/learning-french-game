import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { useLocation } from 'react-router'
import { lookUp, type Finding } from '../../dictionary/lookUp'
import { useNotebook, type PickedText } from '../../notebook/NotebookContext'
import { CONNECTOR, listSenses, type Sense } from '../../notebook/senses'
import { findLearningPlace } from '../../village/learningPlace'
import DictionaryLinks from './DictionaryLinks'
import './WordCard.css'

type Choice = Sense | 'own'

/** La fiche d'un mot : ses sens, ou une définition à soi, puis « Garder ce mot ». */
function WordCard({ picked }: { picked: PickedText }) {
  const { words, pick, save, open, isOpen } = useNotebook()
  const { pathname } = useLocation()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [senses, setSenses] = useState<Sense[] | null>(null)
  const [choice, setChoice] = useState<Choice>('own')
  const [ownDefinition, setOwnDefinition] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [savedText, setSavedText] = useState<string | null>(null)

  useEffect(() => dialogRef.current?.showModal(), [])

  useEffect(() => {
    let isCurrent = true
    lookUp(picked.text, picked.sentence)
      // Sans réseau, on peut toujours écrire sa propre définition.
      .catch((): Finding[] => [])
      .then((findings) => {
        if (!isCurrent) return
        const found = listSenses(findings, picked)
        setSenses(found)
        setChoice(found[0] ?? 'own')
      })

    return () => {
      isCurrent = false
    }
  }, [picked])

  const title = choice === 'own' ? picked.text : choice.title
  const known = words?.find(({ text }) => text === title)
  const close = () => pick(null)

  function getDefinition(): { definition: string; nature: string | null } {
    if (choice === 'own') return { definition: ownDefinition.trim(), nature: picked.nature ?? null }
    // Elle n'a pas pu choisir le sens : on garde tous ceux du mot.
    if (picked.isSecret) {
      const all = (senses ?? []).filter((sense) => sense.title === choice.title).map(({ definition }) => definition)

      return { definition: all.join(' / ').slice(0, 600), nature: choice.nature }
    }

    return { definition: choice.definition, nature: choice.isLesson ? picked.nature ?? null : choice.nature }
  }

  async function keep(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      // Sans phrase, le mot a été cherché depuis le carnet, ou c'est une mauvaise réponse.
      const origin = picked.sentence === picked.text
        ? { context: null, place: picked.place ?? null }
        : { context: picked.sentence, place: picked.place ?? findLearningPlace(pathname) }
      await save({ text: title, ...getDefinition(), ...origin })
      setSavedText(title)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setBusy(false)
    }
  }

  function openNotebook() {
    close()
    open()
  }

  function renderSense(sense: Sense, index: number) {
    const isNewTitle = sense.title !== senses?.[index - 1]?.title || sense.nature !== senses?.[index - 1]?.nature

    return (
      <div key={`${sense.title}-${sense.nature}-${sense.definition}`}>
        {isNewTitle && <h3>{sense.title} <small>{sense.nature}</small></h3>}
        <label className="word-sense">
          <input type="radio" name="sense" checked={choice === sense} onChange={() => setChoice(sense)} />
          <span>{sense.definition}</span>
        </label>
      </div>
    )
  }

  function renderChoices() {
    if (senses === null) return <p>Je cherche dans le dictionnaire…</p>

    if (picked.isSecret && senses.length > 0) {
      return <p>Réponds d’abord à la question ! Garde « <strong>{title}</strong> » maintenant, sa définition t’attendra dans ton carnet.</p>
    }

    return (
      <fieldset>
        <legend>{senses.length > 0 ? 'Quel sens a-t-il ici ?' : 'Je ne trouve pas ce mot. Écris ce qu’il veut dire, ou garde-le pour plus tard.'}</legend>
        {senses.map(renderSense)}
        {senses.length > 0 && (
          <label className="word-sense">
            <input type="radio" name="sense" checked={choice === 'own'} onChange={() => setChoice('own')} />
            <span>Écrire ma définition</span>
          </label>
        )}
        {choice === 'own' && (
          <textarea
            aria-label="Ma définition"
            placeholder="Avec mes mots…"
            maxLength={600}
            rows={3}
            value={ownDefinition}
            onChange={(event) => setOwnDefinition(event.target.value)}
          />
        )}
      </fieldset>
    )
  }

  return (
    <dialog ref={dialogRef} className="word-card" aria-label={`Garder « ${picked.text} »`} onClose={close}>
      {savedText !== null ? (
        <div className="word-card-done" role="status">
          <h2 className="ribbon">C’est noté !</h2>
          <p>« <strong>{savedText}</strong> » est dans ton carnet.</p>
          <div className="word-card-actions">
            <button type="button" className="main-button" onClick={close}>Continuer</button>
            {!isOpen && <button type="button" className="word-card-quiet" onClick={openNotebook}>Voir mon carnet</button>}
          </div>
        </div>
      ) : (
        <form onSubmit={keep}>
          <h2 className="ribbon">{picked.text}</h2>
          {renderChoices()}
          {senses && !picked.isSecret && <DictionaryLinks title={title} isFound={senses.some(({ isLesson, nature }) => !isLesson && nature !== CONNECTOR)} />}
          {error && <p role="alert">{error}</p>}
          <div className="word-card-actions">
            <button type="submit" className="main-button" disabled={busy || senses === null || known !== undefined}>
              {known ? 'Déjà dans ton carnet' : 'Garder dans mon carnet'}
            </button>
            <button type="button" className="word-card-quiet" onClick={close}>Fermer</button>
          </div>
        </form>
      )}
    </dialog>
  )
}

export default WordCard
