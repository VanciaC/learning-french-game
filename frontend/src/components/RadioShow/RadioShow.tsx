import { useState } from 'react'
import { parseTurn } from '../../exercises/transcript'
import type { RecordingPlayer } from '../../hooks/useRecording'
import type { SeriesDocument } from '../../types/Series'
import ExamPlayer from '../ExamPlayer/ExamPlayer'
import FreePlayer from '../FreePlayer/FreePlayer'
import RadioVideo from '../RadioVideo/RadioVideo'
import './RadioShow.css'

type RadioShowProps = {
  document: SeriesDocument
  player: RecordingPlayer
  /** À lire avant d'écouter, comme à l'examen. */
  questions: string[]
  /** Tout est répondu, ou l'émission est déjà connue : on écoute librement, texte sous les yeux. */
  isOver: boolean
}

/** Une émission : on l'écoute comme à l'examen, puis on peut la réécouter et la lire. */
function RadioShow({ document, player, questions, isOver }: RadioShowProps) {
  const { title, paragraphs, recording } = document
  const video = recording?.video
  const [isFree, setIsFree] = useState(false)
  const [wantsText, setWantsText] = useState(false)
  // Le texte vient à la fin, ou tout de suite si l'enregistrement ne se lance pas.
  const showsText = isOver || wantsText || !(player.canPlay || video)

  return (
    <article className="radio-show" aria-label={title}>
      <h3>{title}</h3>

      {video && <RadioVideo id={video} title={title} />}

      {player.canPlay && (isOver || isFree
        ? <FreePlayer player={player} />
        : <ExamPlayer player={player} questions={questions} onLeave={() => setIsFree(true)} />
      )}

      {!player.canPlay && !video && <p>L’enregistrement ne se lance pas. Lis l’émission à la place.</p>}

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
        <button type="button" className="radio-link" onClick={() => setWantsText(true)}>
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
