import './RadioVideo.css'

// La version de YouTube qui ne dépose pas de cookie avant la lecture.
const PLAYER = 'https://www.youtube-nocookie.com/embed'

type RadioVideoProps = {
  /** L'identifiant de la vidéo sur YouTube. */
  id: string
  title: string
}

/** Une vidéo dans le téléviseur du studio. Elle reste chez YouTube : on ne la copie pas. */
function RadioVideo({ id, title }: RadioVideoProps) {
  return (
    <div className="radio-video">
      <iframe
        src={`${PLAYER}/${id}?rel=0&playsinline=1`}
        title={title}
        allow="encrypted-media; picture-in-picture; fullscreen"
        // YouTube refuse de lire une vidéo s'il ne sait pas quel site l'affiche.
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  )
}

export default RadioVideo
