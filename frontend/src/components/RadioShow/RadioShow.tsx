import { useState } from 'react'
import { parseTurn } from '../../exercises/transcript'
import type { RecordingPlayer } from '../../hooks/useRecording'
import { useQuietMusic } from '../../sound/SoundContext'
import type { SeriesDocument } from '../../types/Series'
import ExamPlayer from '../ExamPlayer/ExamPlayer'
import FreePlayer from '../FreePlayer/FreePlayer'
import PagedText from '../PagedText/PagedText'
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
  const { title, genre, paragraphs, publication, introduction } = document
  const video = publication?.video
  // YouTube ne nous dit pas quand la vidéo tourne : on baisse la musique dès qu'elle est à l'écran.
  useQuietMusic(player.isPlaying || Boolean(video))
  const [isFree, setIsFree] = useState(false)
  const [wantsText, setWantsText] = useState(false)
  // Le texte vient à la fin, ou tout de suite si l'enregistrement ne se lance pas.
  const showsText = isOver || wantsText || !(player.canPlay || video)

  return (
    <PagedText>
      <article className="radio-show" aria-label={title}>
        <p className="radio-genre">{genre}</p>
        <h3>{title}</h3>
        {introduction && <p className="radio-introduction">{introduction}</p>}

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
            {video ? 'Je préfère lire un résumé' : 'Je préfère lire le texte'}
          </button>
        )}

        {video && isOver && (
          <a className="radio-link" href={publication.source} target="_blank" rel="noreferrer">Lire la transcription complète</a>
        )}

        {publication && (
          <p className="radio-credit">
            De vraies voix : {video ? 'une vidéo de' : 'un extrait de'} <a href={publication.source} target="_blank" rel="noreferrer">{publication.author}</a>, licence {publication.license}.
          </p>
        )}
      </article>
    </PagedText>
  )
}

export default RadioShow
