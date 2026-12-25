import { parseTurn } from '../../exercises/transcript'
import { useSpeech } from '../../hooks/useSpeech'
import type { SeriesDocument } from '../../types/Series'
import type { PlaceId } from '../../village/places'
import DocumentPage from '../DocumentPage/DocumentPage'
import GazetteFile from '../GazetteFile/GazetteFile'
import RadioShow from '../RadioShow/RadioShow'

type ExerciseDocumentProps = {
  place: PlaceId
  document: SeriesDocument
  /** L'émission a déjà été écoutée : on montre son texte tout de suite. */
  isKnown: boolean
}

/** Le texte d'un exercice venu d'un autre lieu, présenté comme dans ce lieu. */
function ExerciseDocument({ place, document, isKnown }: ExerciseDocumentProps) {
  if (place === 'radio') return <RadioPlayer key={document.title} document={document} isKnown={isKnown} />
  if (place === 'gazette') return <GazetteFile document={document} />

  return <DocumentPage document={document} />
}

function RadioPlayer({ document, isKnown }: Omit<ExerciseDocumentProps, 'place'>) {
  const { canSpeak, isPlaying, play, stop } = useSpeech(document.paragraphs.map(parseTurn))

  return <RadioShow document={document} canSpeak={canSpeak} isPlaying={isPlaying} isOver={isKnown} onPlay={play} onStop={stop} />
}

export default ExerciseDocument
