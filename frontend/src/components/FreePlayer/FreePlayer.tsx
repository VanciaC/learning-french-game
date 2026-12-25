import { formatTime } from '../../exercises/time'
import type { RecordingPlayer } from '../../hooks/useRecording'
import VolumeSlider from '../VolumeSlider/VolumeSlider'
import './FreePlayer.css'

const SLOW = 0.8
/** De quoi réentendre la phrase qu'on vient de manquer. */
const REPLAY = 5

/** L'écoute libre : on arrête, on ralentit, on revient en arrière. */
function FreePlayer({ player }: { player: RecordingPlayer }) {
  const { isPlaying, position, duration, play, pause, moveTo, volume, setVolume } = player

  return (
    <>
      <div className="radio-tape">
        <input
          type="range"
          aria-label="Position dans l’émission"
          aria-valuetext={`${formatTime(position)} sur ${formatTime(duration)}`}
          min={0}
          max={Math.max(duration, 1)}
          value={position}
          onChange={({ target }) => moveTo(Number(target.value))}
        />
        <span aria-hidden="true">{formatTime(position)} / {formatTime(duration)}</span>
      </div>
      <VolumeSlider volume={volume} onChange={setVolume} />
      <div className="radio-buttons">
        {isPlaying ? (
          <button type="button" className="main-button" onClick={pause}>Pause</button>
        ) : (
          <>
            <button type="button" className="main-button" onClick={() => play()}>Écouter</button>
            <button type="button" className="main-button radio-slow" onClick={() => play(SLOW)}>Plus lentement</button>
          </>
        )}
        <button type="button" className="main-button radio-slow" onClick={() => moveTo(position - REPLAY)}>
          Reculer de {REPLAY} s
        </button>
      </div>
    </>
  )
}

export default FreePlayer
