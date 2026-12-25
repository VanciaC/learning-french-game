import { useState } from 'react'
import { getRhythm } from '../../exercises/listening'
import type { RecordingPlayer } from '../../hooks/useRecording'
import Countdown from '../Countdown/Countdown'
import './ExamPlayer.css'

const PLAY_NAMES = ['Première écoute', 'Deuxième écoute']

type ExamPlayerProps = {
  player: RecordingPlayer
  questions: string[]
  onLeave: () => void
}

/** L'écoute dans les conditions du DALF : on lit les questions, on écoute, et la bande ne revient pas en arrière. */
function ExamPlayer({ player, questions, onLeave }: ExamPlayerProps) {
  const { isPlaying, position, duration, timesHeard, play } = player
  const [launches, setLaunches] = useState(0)
  const { reading, plays, between, answering } = getRhythm(duration)

  // Le nombre d'écoutes dépend de la durée : on attend de la connaître.
  const isReady = duration > 0
  const isListening = launches > timesHeard
  const playsLeft = plays - launches

  function launch() {
    setLaunches(launches + 1)
    play()
  }

  function getPause() {
    if (launches === 0) return { label: 'Lis les questions', seconds: reading }

    return playsLeft > 0 ? { label: 'Commence à répondre', seconds: between } : { label: 'Termine tes réponses', seconds: answering }
  }

  return (
    <div className="exam-player">
      {!isReady && <p>La bande se met en place…</p>}
      {isReady && <p>{plays === 1 ? 'Document court : une seule écoute.' : 'Document long : deux écoutes.'}</p>}

      {isReady && (isListening ? (
        <>
          <p className="exam-player-now" aria-live="polite">{plays === 1 ? 'Écoute' : PLAY_NAMES[launches - 1]}</p>
          <progress aria-label="Avancée de l’écoute" value={position} max={Math.max(duration, 1)} />
          {!isPlaying && <button type="button" className="main-button" onClick={() => play()}>Reprendre</button>}
        </>
      ) : (
        <>
          <Countdown key={launches} {...getPause()} onEnd={playsLeft > 0 ? launch : undefined} />
          {playsLeft > 0 && (
            <button type="button" className="main-button" onClick={launch}>
              {launches === 0 ? 'Lancer l’écoute' : 'Lancer la deuxième écoute'}
            </button>
          )}
        </>
      ))}

      <h4>Les questions</h4>
      <ol className="exam-questions">
        {questions.map((question) => <li key={question}>{question.replaceAll('*', '')}</li>)}
      </ol>

      <button type="button" className="radio-link" onClick={onLeave}>Écouter à mon rythme, sans chrono</button>
    </div>
  )
}

export default ExamPlayer
