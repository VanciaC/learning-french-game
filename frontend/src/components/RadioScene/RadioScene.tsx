import { useState, type CSSProperties } from 'react'
import type { SceneProps } from '../../exercises/ExerciseGame'
import { parseTurn } from '../../exercises/transcript'
import { useSpeech } from '../../hooks/useSpeech'
import type { SeriesDocument } from '../../types/Series'
import DeskLayout from '../DeskLayout/DeskLayout'
import './RadioScene.css'

const REELS = 6
const NORMAL = 1
const SLOW = 0.8

/** Le studio : la bande tourne pendant l'écoute, et chaque réponse range une bobine. */
function RadioScene({ exercises, document }: SceneProps) {
  const turns = document?.paragraphs.map(parseTurn) ?? []
  const { canSpeak, isPlaying, play, stop } = useSpeech(turns)
  const answered = exercises.filter(({ answer }) => answer !== null).length

  const studio = (
    <div
      className={isPlaying ? 'radio-studio radio-playing' : 'radio-studio'}
      role="img"
      aria-label={`Le studio : ${answered} bobines rangées sur ${exercises.length || REELS}`}
    >
      <span className="radio-sign" />
      <span className="radio-reel" />
      <span className="radio-reel radio-reel-right" />
      {exercises.map(({ id, correct }, index) => correct !== null && (
        <span
          key={id}
          className={correct ? 'radio-box' : 'radio-box radio-tangled'}
          style={{ '--slot': index } as CSSProperties}
        />
      ))}
    </div>
  )

  return (
    <DeskLayout wall={studio} hint="Commence, et je lance la première bande.">
      {document && (
        <Show
          document={document}
          canSpeak={canSpeak}
          isPlaying={isPlaying}
          isOver={answered === exercises.length}
          onPlay={play}
          onStop={stop}
        />
      )}
    </DeskLayout>
  )
}

type ShowProps = {
  document: SeriesDocument
  canSpeak: boolean
  isPlaying: boolean
  isOver: boolean
  onPlay: (rate: number) => void
  onStop: () => void
}

function Show({ document, canSpeak, isPlaying, isOver, onPlay, onStop }: ShowProps) {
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

export default RadioScene
