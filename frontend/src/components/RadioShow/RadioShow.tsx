import { useState } from 'react'
import { parseTurn } from '../../exercises/transcript'
import type { RecordingPlayer } from '../../hooks/useRecording'
import type { SeriesDocument } from '../../types/Series'
import RadioVideo from '../RadioVideo/RadioVideo'
import './RadioShow.css'

const NORMAL = 1
const SLOW = 0.8
/** De quoi réentendre la phrase qu'on vient de manquer. */
const REPLAY = 5

type RadioShowProps = {
  document: SeriesDocument
  player: RecordingPlayer
  isOver: boolean
}

function formatTime(seconds: number): string {
  const rounded = Math.floor(seconds)

  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, '0')}`
}

/** Une émission : on l'écoute, puis on peut la lire. */
function RadioShow({ document, player, isOver }: RadioShowProps) {
  const { canPlay, isPlaying, position, duration, play, pause, moveTo } = player
  const { title, paragraphs, recording } = document
  const [wantsText, setWantsText] = useState(false)
  const video = recording?.video
  // On écoute d'abord. Le texte vient à la fin, ou tout de suite si l'enregistrement ne se lance pas.
  const showsText = isOver || wantsText || !(canPlay || video)

  return (
    <article className="radio-show" aria-label={title}>
      <h3>{title}</h3>

      {video && <RadioVideo id={video} title={title} />}

      {canPlay && (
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
          <div className="radio-buttons">
            {isPlaying ? (
              <button type="button" className="main-button" onClick={pause}>Pause</button>
            ) : (
              <>
                <button type="button" className="main-button" onClick={() => play(NORMAL)}>Écouter</button>
                <button type="button" className="main-button radio-slow" onClick={() => play(SLOW)}>Plus lentement</button>
              </>
            )}
            <button type="button" className="main-button radio-slow" onClick={() => moveTo(position - REPLAY)}>
              Reculer de {REPLAY} s
            </button>
          </div>
        </>
      )}

      {!canPlay && !video && <p>L’enregistrement ne se lance pas. Lis l’émission à la place.</p>}

      {showsText ? (
        <dl className="radio-transcript">
          {paragraphs.map(parseTurn).map(({ speaker, text }, index) => (
            <div key={index}>
              <dt>{speaker}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <button type="button" className="radio-read" onClick={() => setWantsText(true)}>
          Je préfère lire le texte
        </button>
      )}

      {recording && (
        <p className="radio-credit">
          De vraies voix : {video ? 'une vidéo de' : 'un extrait de'} <a href={recording.source} target="_blank" rel="noreferrer">{recording.author}</a>, licence {recording.license}.
        </p>
      )}
    </article>
  )
}

export default RadioShow
