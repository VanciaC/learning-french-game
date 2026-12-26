import { Link } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import DailyTickets from '../../components/DailyTickets/DailyTickets'
import ExerciseCard from '../../components/ExerciseCard/ExerciseCard'
import InfoBubble from '../../components/InfoBubble/InfoBubble'
import NightNotice from '../../components/NightNotice/NightNotice'
import RoomLayout from '../../components/RoomLayout/RoomLayout'
import RuleList from '../../components/RuleList/RuleList'
import SeriesResult from '../../components/SeriesResult/SeriesResult'
import Speech from '../../components/Speech/Speech'
import { getDocumentName } from '../../exercises/reading'
import { getPortrait, isTraining, type ExerciseGame } from '../../exercises/ExerciseGame'
import { useSeries } from '../../hooks/useSeries'
import { useMusic } from '../../sound/SoundContext'
import './ExercisePage.css'

type RulesProps = {
  game: ExerciseGame
  rewardCoins: number
}

function Rules({ game, rewardCoins }: RulesProps) {
  return (
    <RuleList rules={game.rules}>
      <p>Un sans-faute rapporte {rewardCoins} sous, et chaque erreur en fait perdre une part. Seule ta première réponse compte.</p>
      {game.isExam ? (
        <p>L’essai pèse lourd dans le gain, comme dans la note. Un seul examen par jour, quand tu veux, même la nuit. Le suivant arrive à 4 h du matin.</p>
      ) : (
        <p>
          {game.isReview ? 'Ici, tes révisions sont payées en entier.' : 'Une question déjà vue rapporte moitié.'} Chaque
          ticket paie une série : la première du jour en entier, les suivantes à moitié. Sans ticket, le lieu ferme, puis rouvre la nuit pour t’entraîner sans limite.
        </p>
      )}
    </RuleList>
  )
}

function ExercisePage({ game }: { game: ExerciseGame }) {
  const { placeId, title, host, night, isSpoken, door, Practice, Scene } = game
  const { updateCoins } = useAuth()
  const { quest, series, paidSeriesLeft, isAtWelcome, day, hasNothingToDo, current, error, busy, start, answer, claim, next } =
    useSeries({ placeId, showsCorrections: !game.isExam, onCoinsChange: updateCoins })

  const { isNight } = day
  const isFree = isTraining(game, isNight)
  /** Les séries du jour sont faites, et on ne peut pas encore s'entraîner. */
  const isClosed = !isFree && !series && paidSeriesLeft === 0

  useMusic(isNight ? 'night' : placeId)

  const rules = quest && <Rules game={game} rewardCoins={quest.rewardCoins} />

  // À l'accueil, le décor attend : on ne montre pas encore le texte d'une série en cours.
  const isPlaying = !isAtWelcome && !hasNothingToDo
  const exercises = isPlaying && series ? series.exercises : []
  const shown = isPlaying ? current : null
  // À la fin, le texte reste sous les corrections, sauf si la série en a mélangé plusieurs.
  const read = shown ?? (game.isExam || game.isReview ? null : exercises[0])
  const document = read?.document ?? null

  function getStory(): string {
    if (isClosed) return night.closed

    return isNight ? night.story : game.story
  }

  function getStartLabel(): string {
    if (series) return 'Reprendre ma série'

    return isNight ? night.action : 'Commencer'
  }

  return (
    <RoomLayout
      title={title}
      placeId={placeId}
      isNight={isNight}
      room={<Scene key={series?.id} exercises={exercises} current={shown} document={document} />}
      reading={read && document && {
        id: document.title,
        name: getDocumentName(read.place),
        panelName: shown ? `Question ${exercises.indexOf(shown) + 1}` : 'Corrections',
      }}
      help={isPlaying && (
        <InfoBubble title="Comment jouer" label="Comment jouer" portrait={getPortrait(host, isNight)}>
          {rules}
        </InfoBubble>
      )}
    >
      {error && <p role="alert">{error}</p>}

      {hasNothingToDo && <Speech {...host} isNight={isNight} text={game.nothingToDo ?? 'Je n’ai pas encore d’exercice pour toi. Repasse bientôt !'} />}

      {quest && isAtWelcome && !hasNothingToDo && (
        <>
          <Speech {...host} isNight={isNight} text={getStory()} />
          {!isFree && <DailyTickets left={paidSeriesLeft} total={quest.paidSeriesPerDay} />}
          {isClosed && !game.isExam && <NightNotice day={day} />}
          {!isClosed && (
            <button type="button" className={isNight ? 'main-button night-button' : 'main-button'} disabled={busy} onClick={start}>
              {getStartLabel()}
            </button>
          )}
          {door && <Link to={door.path} className="exercise-door">{door.label}</Link>}
          <section className="exercise-rules">
            <h3 className="ribbon">Comment jouer</h3>
            {rules}
          </section>
        </>
      )}

      {shown && (
        <ExerciseCard
          exercise={shown}
          position={exercises.indexOf(shown) + 1}
          total={exercises.length}
          isSpoken={isSpoken && !isNight}
          showsPlace={shown.place !== placeId}
          busy={busy}
          onAnswer={(choice) => answer(shown.id, choice)}
          onClaim={() => claim(shown.id)}
          onNext={next}
          practice={Practice && <Practice key={shown.id} exercise={shown} />}
        />
      )}

      {isPlaying && quest && series?.finished && !shown && (
        <SeriesResult series={series} game={game} paidSeriesLeft={paidSeriesLeft} paidSeriesPerDay={quest.paidSeriesPerDay} day={day} busy={busy} onRestart={start} onClaim={claim} />
      )}
    </RoomLayout>
  )
}

export default ExercisePage
