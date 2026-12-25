import { useAuth } from '../../auth/AuthContext'
import ExerciseCard from '../../components/ExerciseCard/ExerciseCard'
import HostSpeech from '../../components/HostSpeech/HostSpeech'
import InfoBubble from '../../components/InfoBubble/InfoBubble'
import RoomLayout from '../../components/RoomLayout/RoomLayout'
import SeriesResult from '../../components/SeriesResult/SeriesResult'
import type { ExerciseGame } from '../../exercises/ExerciseGame'
import { useSeries } from '../../hooks/useSeries'
import './ExercisePage.css'

type RulesProps = {
  rules: string[]
  isReview: boolean
  rewardCoins: number
  paidReviewsLeft: number
}

function Rules({ rules, isReview, rewardCoins, paidReviewsLeft }: RulesProps) {
  return (
    <>
      {rules.map((rule) => <p key={rule}>{rule}</p>)}
      <p>Un sans-faute rapporte {rewardCoins} sous, et chaque erreur en fait perdre une part. Seule ta première réponse compte.</p>
      <p>
        {isReview ? 'Ici, tu es payée' : 'Une phrase déjà vue rapporte moitié,'} dans la limite de 3 révisions payées par jour.
        Il t’en reste {paidReviewsLeft}.
      </p>
    </>
  )
}

function ExercisePage({ game }: { game: ExerciseGame }) {
  const { placeId, title, host, story, comments, isSpoken, Scene } = game
  const { updateCoins } = useAuth()
  const { quest, series, paidReviewsLeft, hasPlayed, hasNothingToDo, current, error, busy, start, answer, next } =
    useSeries({ placeId, showsCorrections: !game.isExam, onCoinsChange: updateCoins })

  const exercises = series?.exercises ?? []
  const showsResult = series?.finished && !current

  const rules = quest && (
    <Rules
      rules={game.rules}
      isReview={game.isReview ?? false}
      rewardCoins={quest.rewardCoins}
      paidReviewsLeft={paidReviewsLeft}
    />
  )

  return (
    <RoomLayout
      title={title}
      placeId={placeId}
      room={<Scene key={series?.id} exercises={exercises} current={current} document={(current ?? exercises[0])?.document ?? null} />}
      help={series && rules && (
        <InfoBubble title="Comment jouer" portrait={host.portrait}>
          <p className="exercise-story">{story}</p>
          {rules}
        </InfoBubble>
      )}
    >
      {error && <p role="alert">{error}</p>}

      {hasNothingToDo && <HostSpeech host={host} text={game.nothingToDo ?? 'Je n’ai pas encore d’exercice pour toi. Repasse bientôt !'} />}

      {quest && !series && !hasNothingToDo && (
        <>
          <HostSpeech host={host} text={story} />
          <button type="button" className="main-button" disabled={busy} onClick={start}>
            Commencer
          </button>
          <section className="exercise-rules">
            <h3>Comment jouer</h3>
            {rules}
          </section>
        </>
      )}

      {current && (
        <ExerciseCard
          exercise={current}
          position={exercises.indexOf(current) + 1}
          total={exercises.length}
          isSpoken={isSpoken}
          showsPlace={current.place !== placeId}
          busy={busy}
          onAnswer={(choice) => answer(current.id, choice)}
          onNext={next}
        />
      )}

      {showsResult && !hasNothingToDo && (
        <SeriesResult
          series={series}
          host={host}
          comments={comments}
          isExam={game.isExam ?? false}
          paidReviewsLeft={paidReviewsLeft}
          justFinished={hasPlayed}
          busy={busy}
          onRestart={start}
        />
      )}
    </RoomLayout>
  )
}

export default ExercisePage
