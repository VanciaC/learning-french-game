import { useState } from 'react'
import { parseTurn } from '../../exercises/transcript'
import type { SeriesDocument } from '../../types/Series'
import './RadioShow.css'

const NORMAL = 1
const SLOW = 0.8

type RadioShowProps = {
  document: SeriesDocument
  canSpeak: boolean
  isPlaying: boolean
  isOver: boolean
  onPlay: (rate: number) => void
  onStop: () => void
}

/** Une émission : on l'écoute, puis on peut la lire. */
function RadioShow({ document, canSpeak, isPlaying, isOver, onPlay, onStop }: RadioShowProps) {
  const [wantsText, setWantsText] = useState(false)
  // On écoute d'abord. Le texte vient à la fin, ou tout de suite si l'appareil ne sait pas lire en français.
  const showsText = isOver || wantsText || !canSpeak

  return (
    <article className="radio-show" aria-label={document.title}>
      <h3>{document.title}</h3>

      {canSpeak ? (
        <div className="radio-buttons">
          {isPlaying ? (
            <button type="button" className="main-button" onClick={onStop}>Arrêter</button>
          ) : (
            <>
              <button type="button" className="main-button" onClick={() => onPlay(NORMAL)}>Écouter</button>
              <button type="button" className="main-button radio-slow" onClick={() => onPlay(SLOW)}>Plus lentement</button>
            </>
          )}
        </div>
      ) : (
        <p>Ton navigateur n’a pas de voix française. Lis l’émission à la place.</p>
      )}

      {showsText ? (
        <dl className="radio-transcript">
          {document.paragraphs.map(parseTurn).map(({ speaker, text }) => (
            <div key={text}>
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
    </article>
  )
}

export default RadioShow
