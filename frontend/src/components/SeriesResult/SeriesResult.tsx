import { isTraining, type ExerciseGame } from '../../exercises/ExerciseGame'
import type { Day } from '../../types/Day'
import type { Series } from '../../types/Series'
import CoinPile from '../CoinPile/CoinPile'
import Coins from '../Coins/Coins'
import CorrectionCard from '../CorrectionCard/CorrectionCard'
import DailyTickets from '../DailyTickets/DailyTickets'
import EssayReview from '../EssayReview/EssayReview'
import ExamResult from '../ExamResult/ExamResult'
import NightNotice from '../NightNotice/NightNotice'
import Speech from '../Speech/Speech'
import './SeriesResult.css'

type SeriesResultProps = {
  series: Series
  game: ExerciseGame
  paidSeriesLeft: number
  paidSeriesPerDay: number
  day: Day
  busy: boolean
  onRestart: () => void
  onClaim: (exerciseId: number) => void
}

function getComment(comments: ExerciseGame['comments'], score: number, total: number): string {
  if (score === total) return comments.perfect
  if (score >= total / 2) return comments.good

  return comments.hard
}

function SeriesResult({ series, game, paidSeriesLeft, paidSeriesPerDay, day, busy, onRestart, onClaim }: SeriesResultProps) {
  const { host, comments, night, isExam } = game
  const { exercises } = series
  const coins = series.coinsEarned ?? 0
  const score = exercises.filter(({ correct }) => correct).length
  const { isNight } = day
  const isFree = isTraining(game, isNight)
  const isClosed = !isFree && paidSeriesLeft === 0

  return (
    <>
      <section className="series-result">
        {isExam ? <ExamResult exercises={exercises} /> : <h3>{score} / {exercises.length}</h3>}
        <Speech {...host} isNight={isNight} text={getComment(comments, score, exercises.length)} />
        {coins > 0 ? <CoinPile amount={coins} sparkling={score === exercises.length} /> : <Coins amount={coins} />}
        {!isFree && <DailyTickets left={paidSeriesLeft} total={paidSeriesPerDay} />}
        {!isClosed && (
          <button type="button" className={isNight ? 'main-button night-button' : 'main-button'} disabled={busy} onClick={onRestart}>
            {isNight ? night.action : 'Nouveaux exercices'}
          </button>
        )}
        {!isNight && !isExam && <NightNotice day={day} />}
      </section>

      <h3 className="ribbon">Corrections</h3>
      <ul className="series-recap" aria-label="Corrections">
        {exercises.map((exercise, index) => {
          const props = { exercise, busy, onClaim: () => onClaim(exercise.id) }

          return exercise.minWords === null
            ? <CorrectionCard key={exercise.id} position={index + 1} {...props} />
            : <EssayReview key={exercise.id} {...props} />
        })}
      </ul>
    </>
  )
}

export default SeriesResult
