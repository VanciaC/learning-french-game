import type { ExerciseGame } from '../../exercises/ExerciseGame'
import type { Series } from '../../types/Series'
import CoinPile from '../CoinPile/CoinPile'
import Coins from '../Coins/Coins'
import CorrectionCard from '../CorrectionCard/CorrectionCard'
import DailyTickets from '../DailyTickets/DailyTickets'
import ExamResult from '../ExamResult/ExamResult'
import Speech from '../Speech/Speech'
import './SeriesResult.css'

type SeriesResultProps = {
  series: Series
  game: ExerciseGame
  paidSeriesLeft: number
  busy: boolean
  onRestart: () => void
  onClaim: (exerciseId: number) => void
}

function getComment(comments: ExerciseGame['comments'], score: number, total: number): string {
  if (score === total) return comments.perfect
  if (score >= total / 2) return comments.good

  return comments.hard
}

function SeriesResult({ series, game, paidSeriesLeft, busy, onRestart, onClaim }: SeriesResultProps) {
  const { host, comments, night, isExam } = game
  const { exercises } = series
  const coins = series.coinsEarned ?? 0
  const score = exercises.filter(({ correct }) => correct).length
  const isClosed = paidSeriesLeft === 0

  function getRestartLabel(): string {
    if (isClosed) return night.action

    return isExam ? 'Nouvel examen' : 'Nouveaux exercices'
  }

  return (
    <>
      <section className="series-result">
        {isExam ? <ExamResult exercises={exercises} /> : <h3>{score} / {exercises.length}</h3>}
        <Speech {...host} text={getComment(comments, score, exercises.length)} />
        {coins > 0 ? <CoinPile amount={coins} sparkling={score === exercises.length} /> : <Coins amount={coins} />}
        <DailyTickets left={paidSeriesLeft} />
        {isClosed && <p>Le lieu ferme jusqu’à demain. Tu peux continuer à t’entraîner, mais sans gagner de sous.</p>}
        <button type="button" className={isClosed ? 'main-button night-button' : 'main-button'} disabled={busy} onClick={onRestart}>
          {getRestartLabel()}
        </button>
      </section>

      <h3 className="ribbon">Corrections</h3>
      <ul className="series-recap" aria-label="Corrections">
        {exercises.map((exercise, index) => (
          <CorrectionCard
            key={exercise.id}
            exercise={exercise}
            position={index + 1}
            busy={busy}
            onClaim={() => onClaim(exercise.id)}
          />
        ))}
      </ul>
    </>
  )
}

export default SeriesResult
