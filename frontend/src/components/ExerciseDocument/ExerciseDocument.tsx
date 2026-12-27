import { useRecording } from '../../hooks/useRecording'
import type { SeriesDocument } from '../../types/Series'
import type { PlaceId } from '../../village/places'
import DocumentPage from '../DocumentPage/DocumentPage'
import GazetteFile from '../GazetteFile/GazetteFile'
import RadioShow from '../RadioShow/RadioShow'
import './ExerciseDocument.css'

type ExerciseDocumentProps = {
  place: PlaceId
  document: SeriesDocument
  /** Les questions posées sur ce document. */
  questions: string[]
  /** L'émission a déjà été écoutée : on montre son texte tout de suite. */
  isKnown: boolean
}

/** Le texte d'un exercice venu d'un autre lieu, présenté comme dans ce lieu. */
function ExerciseDocument(props: ExerciseDocumentProps) {
  // Un mot gardé ici se range avec le lieu d'où vient le texte.
  return <div className="exercise-document" data-place={props.place}><PlaceDocument {...props} /></div>
}

function PlaceDocument({ place, document, questions, isKnown }: ExerciseDocumentProps) {
  if (place === 'radio') return <RadioPlayer key={document.title} document={document} questions={questions} isKnown={isKnown} />
  if (place === 'gazette') return <GazetteFile key={document.title} document={document} />

  return <DocumentPage document={document} />
}

function RadioPlayer({ document, questions, isKnown }: Omit<ExerciseDocumentProps, 'place'>) {
  const player = useRecording(document.publication?.file)

  return <RadioShow document={document} player={player} questions={questions} isOver={isKnown} />
}

export default ExerciseDocument
