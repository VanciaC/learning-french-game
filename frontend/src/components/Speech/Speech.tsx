import { useTypewriter } from '../../hooks/useTypewriter'
import './Speech.css'

type SpeechProps = {
  name: string
  job?: string
  portrait: string
  text: string
}

/** Un personnage qui parle : son portrait s'anime tant que le texte s'écrit. Un clic affiche tout. */
function Speech({ name, job, portrait, text }: SpeechProps) {
  const { said, unsaid, isTalking, finish } = useTypewriter(text)

  return (
    <figure className={isTalking ? 'speech speech-talking' : 'speech'} onClick={finish}>
      <img src={portrait} alt="" width={64} height={64} />
      <figcaption>
        <strong>{name}</strong>
        {job && <small>{job}</small>}
      </figcaption>
      <blockquote>
        {isTalking ? (
          <>
            {/* Un lecteur d'écran lit la phrase entière d'un coup. Le reste, invisible, garde la bulle à sa taille. */}
            <span className="visually-hidden">{text}</span>
            <span aria-hidden="true">{said}<span className="speech-unsaid">{unsaid}</span></span>
          </>
        ) : text}
      </blockquote>
    </figure>
  )
}

export default Speech
