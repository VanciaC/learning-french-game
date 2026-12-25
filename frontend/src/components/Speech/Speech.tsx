import { useEffect, useMemo } from 'react'
import { useTypewriter } from '../../hooks/useTypewriter'
import { useHero } from '../../hero/HeroContext'
import { joinPieces, personalize, slicePieces, type Listener, type Piece } from '../../hero/personalize'
import { useSound } from '../../sound/SoundContext'
import './Speech.css'

type SpeechProps = {
  name: string
  job?: string
  portrait: string
  /** Le portrait à montrer la nuit. Le personnage du compte n'en a pas : seul son décor change. */
  nightPortrait?: string
  isNight?: boolean
  /** Peut contenir « {name} » et « {venue|venu} » : le personnage s'adresse à la personne qui joue. */
  text: string
  /** À qui on parle : par défaut, au personnage du compte. */
  listener?: Listener
}

const LETTERS_PER_SYLLABLE = 6
const VOICES = 13

/** La hauteur de la voix se déduit du nom : la même personne garde toujours la même. */
function getVoice(name: string): number {
  const sum = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0)

  return (sum % VOICES) - 8
}

/** Le prénom ressort toujours, même quand il n'est dit qu'à moitié. */
function Pieces({ pieces }: { pieces: Piece[] }) {
  return pieces.map(({ text, isName }, index) => (
    isName ? <strong key={index} className="hero-name">{text}</strong> : <span key={index}>{text}</span>
  ))
}

/** Un personnage qui parle : son portrait s'anime tant que le texte s'écrit. Un clic affiche tout. */
function Speech({ name, job, portrait, nightPortrait, isNight = false, text: writtenText, listener }: SpeechProps) {
  const { playEffect } = useSound()
  const { hero } = useHero()
  const { name: heroName, gender } = listener ?? hero
  const pieces = useMemo(() => personalize(writtenText, { name: heroName, gender }), [writtenText, heroName, gender])
  const text = joinPieces(pieces)
  const { said, isTalking, finish } = useTypewriter(text)

  // Une syllabe de temps en temps, plus ou moins aiguë selon le personnage.
  const syllable = Math.floor(said.length / LETTERS_PER_SYLLABLE)
  useEffect(() => {
    if (isTalking) playEffect('letter', getVoice(name) + (syllable % 3))
  }, [syllable, isTalking, name, playEffect])

  const classes = ['speech', isTalking && 'speech-talking', isNight && 'speech-night']

  return (
    <figure className={classes.filter(Boolean).join(' ')} onClick={finish}>
      <img src={(isNight && nightPortrait) || portrait} alt="" width={64} height={64} />
      <figcaption>
        <strong>{name}</strong>
        {job && <small>{job}</small>}
      </figcaption>
      <blockquote>
        {isTalking ? (
          <>
            {/* Un lecteur d'écran lit la phrase entière d'un coup. Le reste, invisible, garde la bulle à sa taille. */}
            <span className="visually-hidden">{text}</span>
            <span aria-hidden="true">
              <Pieces pieces={slicePieces(pieces, 0, said.length)} />
              <span className="speech-unsaid"><Pieces pieces={slicePieces(pieces, said.length, text.length)} /></span>
            </span>
          </>
        ) : <Pieces pieces={pieces} />}
      </blockquote>
    </figure>
  )
}

export default Speech
