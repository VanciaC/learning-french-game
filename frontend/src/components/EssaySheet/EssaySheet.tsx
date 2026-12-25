import { useEffect, useRef } from 'react'
import type { SeriesDocument, SeriesExercise } from '../../types/Series'
import './EssaySheet.css'

/** Les étapes d'un essai, dans l'ordre où on les travaille. */
const STEPS: Record<string, string> = {
  question: 'La question',
  plan: 'Le plan',
  argument: 'Un argument',
  example: 'Son exemple',
  concession: 'La concession',
  conclusion: 'La conclusion',
}

type EssaySheetProps = {
  subject: SeriesDocument
  exercises: SeriesExercise[]
}

/** Ses propres mots quand ils conviennent, sinon la réponse attendue. */
function getText({ ideas, correct, answer, solution }: SeriesExercise): string | null {
  return ideas && correct ? answer : solution
}

/** Le sujet d'essai, et en dessous l'essai qui prend forme : chaque réponse ajoute sa ligne. */
function EssaySheet({ subject, exercises }: EssaySheetProps) {
  const sheet = useRef<HTMLElement>(null)
  const written = exercises.filter(({ answer }) => answer !== null)

  // La dernière ligne écrite doit se voir, même quand la feuille dépasse.
  useEffect(() => {
    if (sheet.current && written.length > 0) sheet.current.scrollTop = sheet.current.scrollHeight
  }, [written.length])

  return (
    <article ref={sheet} className="essay-sheet">
      <p className="essay-genre">{subject.genre}</p>
      <h3>{subject.title}</h3>
      {subject.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}

      <h4>Ton essai</h4>
      {written.length === 0 && <p className="essay-empty">La feuille est blanche. Tes réponses vont la remplir.</p>}
      <dl className="essay-steps">
        {written.map((exercise) => (
          <div key={exercise.id} className="essay-step">
            <dt>{STEPS[exercise.theme]}</dt>
            <dd>{getText(exercise)}</dd>
          </div>
        ))}
      </dl>
    </article>
  )
}

export default EssaySheet
