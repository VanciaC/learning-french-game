import { useEffect, type CSSProperties } from 'react'
import type { SceneProps } from '../../exercises/ExerciseGame'
import { parseTurn } from '../../exercises/transcript'
import { useSpeech } from '../../hooks/useSpeech'
import { useSound } from '../../sound/SoundContext'
import DeskLayout from '../DeskLayout/DeskLayout'
import RadioShow from '../RadioShow/RadioShow'
import './RadioScene.css'

const REELS = 6

/** Le studio : la bande tourne pendant l'écoute, et chaque réponse range une bobine. */
function RadioScene({ exercises, document }: SceneProps) {
  const turns = document?.paragraphs.map(parseTurn) ?? []
  const { canSpeak, isPlaying, play, stop } = useSpeech(turns)
  const { setQuiet } = useSound()

  // On coupe la musique pendant l'émission, et on la rend en partant.
  useEffect(() => {
    setQuiet(isPlaying)
    return () => setQuiet(false)
  }, [isPlaying, setQuiet])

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
        <RadioShow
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

export default RadioScene
