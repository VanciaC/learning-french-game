import { useState } from 'react'
import { getRhythm } from '../../exercises/listening'
import type { RecordingPlayer } from '../../hooks/useRecording'
import Countdown from '../Countdown/Countdown'
import VolumeSlider from '../VolumeSlider/VolumeSlider'
import './ExamPlayer.css'

type ExamPlayerProps = {
  player: RecordingPlayer
  questions: string[]
  onLeave: () => void
}

/** L'écoute dans les conditions du DALF : on lit les questions, on écoute une fois, et la bande ne revient pas en arrière. */
function ExamPlayer({ player, questions, onLeave }: ExamPlayerProps) {
  const { isPlaying, position, duration, timesHeard, play, volume, setVolume } = player
  const [isLaunched, setIsLaunched] = useState(false)
  const { reading, answering } = getRhythm(questions.length)

  const isReady = duration > 0
  const isListening = isLaunched && timesHeard === 0

  function launch() {
    setIsLaunched(true)
    play()
  }

  return (
    <div className="exam-player">
      {!isReady && <p>La bande se met en place…</p>}

      {isReady && !isLaunched && (
        <>
          <Countdown key="reading" label="Lis les questions" seconds={reading} onEnd={launch} />
          <button type="button" className="main-button" onClick={launch}>Lancer l’écoute</button>
        </>
      )}
      {isReady && isListening && (
        <>
          <p className="exam-player-now" aria-live="polite">Une seule écoute</p>
          <progress aria-label="Avancée de l’écoute" value={position} max={Math.max(duration, 1)} />
          {!isPlaying && <button type="button" className="main-button" onClick={() => play()}>Reprendre</button>}
        </>
      )}
      {isLaunched && !isListening && <Countdown key="answering" label="Termine tes réponses" seconds={answering} />}

      <VolumeSlider volume={volume} onChange={setVolume} />

      <h4>Les questions</h4>
      <ol className="exam-questions">
        {questions.map((question) => <li key={question}>{question.replaceAll('*', '')}</li>)}
      </ol>

      <button type="button" className="radio-link" onClick={onLeave}>Écouter à mon rythme, sans chrono</button>
    </div>
  )
}

export default ExamPlayer
