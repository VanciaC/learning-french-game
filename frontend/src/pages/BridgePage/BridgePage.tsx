import { useAuth } from '../../auth/AuthContext'
import BridgeScene from '../../components/BridgeScene/BridgeScene'
import ExerciseCard from '../../components/ExerciseCard/ExerciseCard'
import RoomLayout from '../../components/RoomLayout/RoomLayout'
import SeriesResult from '../../components/SeriesResult/SeriesResult'
import { useSeries } from '../../hooks/useSeries'
import './BridgePage.css'

type RulesProps = {
  rewardCoins: number
  paidReviewsLeft: number
}

function Rules({ rewardCoins, paidReviewsLeft }: RulesProps) {
  return (
    <>
      <p>Chaque phrase a perdu son connecteur. Choisis celui qui relie bien les deux idées.</p>
      <p>Regarde le sens (cause, conséquence, opposition, condition) et le verbe qui suit : le subjonctif est un bon indice.</p>
      <p>Une bonne réponse pose une planche solide. Une erreur pose une planche rafistolée, et tu lis pourquoi.</p>
      <p>Un sans-faute rapporte {rewardCoins} sous, et chaque erreur en fait perdre une part. Seule ta première réponse compte.</p>
      <p>Une phrase déjà vue rapporte moitié, dans la limite de 3 révisions payées par jour. Il t’en reste {paidReviewsLeft}.</p>
    </>
  )
}

function BridgePage() {
  const { updateCoins } = useAuth()
  const { quest, series, paidReviewsLeft, hasPlayed, current, error, busy, start, answer, next } = useSeries('bridge', updateCoins)

  const exercises = series?.exercises ?? []
  const showsResult = series?.finished && !current

  const rules = quest && <Rules rewardCoins={quest.rewardCoins} paidReviewsLeft={paidReviewsLeft} />

  return (
    <RoomLayout
      title="Pont des connecteurs"
      placeId="bridge"
      room={<BridgeScene key={series?.id} exercises={exercises} />}
      rules={series && rules}
    >
      {error && <p role="alert">{error}</p>}

      {quest && !series && (
        <>
          <button type="button" className="main-button" disabled={busy} onClick={start}>
            Commencer
          </button>
          <section className="bridge-rules">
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
          busy={busy}
          onAnswer={(choice) => answer(current.id, choice)}
          onNext={next}
        />
      )}

      {showsResult && (
        <SeriesResult
          series={series}
          paidReviewsLeft={paidReviewsLeft}
          justFinished={hasPlayed}
          busy={busy}
          onRestart={start}
        />
      )}
    </RoomLayout>
  )
}

export default BridgePage
