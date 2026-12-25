import type { Series } from '../../types/Series'
import CoinPile from '../CoinPile/CoinPile'
import Coins from '../Coins/Coins'
import Explanation from '../Explanation/Explanation'
import './SeriesResult.css'

type SeriesResultProps = {
  series: Series
  paidReviewsLeft: number
  /** La série vient d'être finie : on fait tomber les pièces gagnées. */
  justFinished: boolean
  busy: boolean
  onRestart: () => void
}

function getComment(score: number, total: number): string {
  if (score === total) return 'Un pont solide d’une rive à l’autre !'
  if (score >= total / 2) return 'Tu es passée, malgré quelques planches rafistolées.'

  return 'Tu es passée de justesse. Relis les corrections, elles t’aideront.'
}

function SeriesResult({ series, paidReviewsLeft, justFinished, busy, onRestart }: SeriesResultProps) {
  const { exercises } = series
  const coins = series.coinsEarned ?? 0
  const isReview = exercises.some(({ isNew }) => !isNew)
  const score = exercises.filter(({ correct }) => correct).length

  return (
    <>
      <section className="series-result">
        <h3>{score} / {exercises.length}</h3>
        <p>{getComment(score, exercises.length)}</p>
        {coins > 0 ? (
          <CoinPile amount={coins} animated={justFinished} sparkling={score === exercises.length} />
        ) : (
          <Coins amount={coins} />
        )}
        {isReview && paidReviewsLeft === 0 && (
          <p>Tu as déjà gagné tes révisions payées du jour ici. Tu peux continuer à t’entraîner, et les sous reviennent demain.</p>
        )}
        <button type="button" className="main-button" disabled={busy} onClick={onRestart}>
          Nouveaux exercices
        </button>
      </section>

      <ul className="series-recap" aria-label="Corrections">
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <p>{exercise.correct ? '✓' : '✗'} {exercise.sentence.replace('___', exercise.solution ?? '')}</p>
            <Explanation exercise={exercise} />
          </li>
        ))}
      </ul>
    </>
  )
}

export default SeriesResult
