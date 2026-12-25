import type { SeriesExercise } from '../../types/Series'
import './Explanation.css'

type ExplanationProps = {
  exercise: SeriesExercise
}

/** Un mot renvoie à sa page de dictionnaire, une règle à celle de l’Académie. */
const SOURCE_LABELS: Record<string, string> = {
  'www.dictionnaire-academie.fr': 'Voir le mot dans le dictionnaire de l’Académie française',
  'www.academie-francaise.fr': 'Lire la règle sur le site de l’Académie française',
  'www.cnrtl.fr': 'Voir le mot dans le Trésor de la langue française (CNRS)',
  'theconversation.com': 'Relire l’article original sur The Conversation',
  'www.librealire.org': 'Lire la transcription complète de l’émission',
  'www.larousse.fr': 'Voir le mot dans le dictionnaire Larousse',
}

/** Le thème d'un texte, lui, s'approfondit sur un site public. */
function getSourceLabel(source: string): string {
  const { hostname } = new URL(source)

  return SOURCE_LABELS[hostname] ?? `En savoir plus sur ce thème : ${hostname.replace('www.', '')}`
}

/** Dans une explication, une ligne qui commence ainsi dit pourquoi une autre réponse ne va pas : « ✗ réponse : raison ». */
const OTHER_ANSWER = '✗ '
const SEPARATOR = '\u00a0: '

type OtherAnswer = {
  answer: string
  reason: string
}

function readOtherAnswer(line: string): OtherAnswer {
  const [answer, ...reason] = line.slice(OTHER_ANSWER.length).split(SEPARATOR)

  return { answer, reason: reason.join(SEPARATOR) }
}

/** L'explication d'une phrase : verte si la réponse était juste, orange sinon. */
function Explanation({ exercise }: ExplanationProps) {
  const lines = exercise.explanation?.split('\n') ?? []
  const otherAnswers = lines.filter((line) => line.startsWith(OTHER_ANSWER)).map(readOtherAnswer)

  return (
    <div className={exercise.correct ? 'explanation explanation-correct' : 'explanation explanation-wrong'}>
      {lines.filter((line) => !line.startsWith(OTHER_ANSWER)).map((line) => <p key={line}>{line}</p>)}
      {otherAnswers.length > 0 && (
        <dl className="explanation-others">
          {otherAnswers.map(({ answer, reason }) => (
            <div key={answer}>
              <dt>{answer}</dt>
              <dd>{reason}</dd>
            </div>
          ))}
        </dl>
      )}
      {exercise.source && (
        <a href={exercise.source} target="_blank" rel="noreferrer">
          {getSourceLabel(exercise.source)} ↗
        </a>
      )}
    </div>
  )
}

export default Explanation
