import { useEffect } from 'react'
import { useTypewriter } from '../../hooks/useTypewriter'
import { useHero } from '../../hero/HeroContext'
import { personalize } from '../../hero/personalize'
import { useSound } from '../../sound/SoundContext'
import './Speech.css'

type SpeechProps = {
  name: string
  job?: string
  portrait: string
  /** Peut contenir « {name} » et « {venue|venu} » : le personnage s'adresse à la personne qui joue. */
  text: string
}

const LETTERS_PER_SYLLABLE = 6
const VOICES = 13

/** La hauteur de la voix se déduit du nom : la même personne garde toujours la même. */
function getVoice(name: string): number {
  const sum = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0)

  return (sum % VOICES) - 8
}

/** Un personnage qui parle : son portrait s'anime tant que le texte s'écrit. Un clic affiche tout. */
function Speech({ name, job, portrait, text: writtenText }: SpeechProps) {
  const { playEffect } = useSound()
  const { hero } = useHero()
  const text = personalize(writtenText, hero)
  const { said, unsaid, isTalking, finish } = useTypewriter(text)

  // Une syllabe de temps en temps, plus ou moins aiguë selon le personnage.
  const syllable = Math.floor(said.length / LETTERS_PER_SYLLABLE)
  useEffect(() => {
    if (isTalking) playEffect('letter', getVoice(name) + (syllable % 3))
  }, [syllable, isTalking, name, playEffect])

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
