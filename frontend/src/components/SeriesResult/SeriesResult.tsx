import type { ExerciseGame, Host } from '../../exercises/ExerciseGame'
import { getCorrectedSentence } from '../../exercises/sentence'
import type { Series } from '../../types/Series'
import CoinPile from '../CoinPile/CoinPile'
import Coins from '../Coins/Coins'
import ExamResult from '../ExamResult/ExamResult'
import Explanation from '../Explanation/Explanation'
import HostSpeech from '../HostSpeech/HostSpeech'
import './SeriesResult.css'

type SeriesResultProps = {
  series: Series
  host: Host
  comments: ExerciseGame['comments']
  isExam: boolean
  paidReviewsLeft: number
  /** La série vient d'être finie : on fait tomber les pièces gagnées. */
  justFinished: boolean
  busy: boolean
  onRestart: () => void
}

function getComment(comments: ExerciseGame['comments'], score: number, total: number): string {
  if (score === total) return comments.perfect
  if (score >= total / 2) return comments.good

  return comments.hard
}

function SeriesResult({ series, host, comments, isExam, paidReviewsLeft, justFinished, busy, onRestart }: SeriesResultProps) {
  const { exercises } = series
  const coins = series.coinsEarned ?? 0
  const isReview = exercises.some(({ isNew }) => !isNew)
  const score = exercises.filter(({ correct }) => correct).length

  return (
    <>
      <section className="series-result">
        {isExam ? <ExamResult exercises={exercises} /> : <h3>{score} / {exercises.length}</h3>}
        <HostSpeech host={host} text={getComment(comments, score, exercises.length)} />
        {coins > 0 ? (
          <CoinPile amount={coins} animated={justFinished} sparkling={score === exercises.length} />
        ) : (
          <Coins amount={coins} />
        )}
        {isReview && paidReviewsLeft === 0 && (
          <p>Tu as déjà gagné tes révisions payées du jour ici. Tu peux continuer à t’entraîner, et les sous reviennent demain.</p>
        )}
        <button type="button" className="main-button" disabled={busy} onClick={onRestart}>
          {isExam ? 'Nouvel examen' : 'Nouveaux exercices'}
        </button>
      </section>

      <ul className="series-recap" aria-label="Corrections">
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <p>{exercise.correct ? '✓' : '✗'} {getCorrectedSentence(exercise.sentence, exercise.solution ?? '')}</p>
            <Explanation exercise={exercise} />
          </li>
        ))}
      </ul>
    </>
  )
}

export default SeriesResult
