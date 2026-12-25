import { useState } from 'react'
import star from '../../assets/ui/star.png'
import { TUTORIAL_STEPS, type TutorialStep } from '../../tutorial/steps'
import './TutorialNotice.css'

type TutorialNoticeProps = {
  step: TutorialStep
  /** L'héroïne est déjà devant le bon lieu. */
  isThere: boolean
  onGo: () => void
}

/** Une étoile qui attend dans un coin. La fiche ne s'ouvre que si on la demande. */
function TutorialNotice({ step, isThere, onGo }: TutorialNoticeProps) {
  const [isOpen, setIsOpen] = useState(false)
  const position = TUTORIAL_STEPS.indexOf(step) + 1

  function go() {
    setIsOpen(false)
    onGo()
  }

  return (
    <div className="tutorial-notice">
      <button
        type="button"
        className="tutorial-star"
        aria-expanded={isOpen}
        aria-label={`Premiers pas, étape ${position} sur ${TUTORIAL_STEPS.length}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <img src={star} alt="" width={42} height={42} />
        <span>{TUTORIAL_STEPS.length - position + 1}</span>
      </button>

      {isOpen && (
        <section className="tutorial-sheet" aria-label="Premiers pas">
          <small>Premiers pas · {position} sur {TUTORIAL_STEPS.length}</small>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
          {!isThere && <button type="button" onClick={go}>M’y conduire</button>}
        </section>
      )}
    </div>
  )
}

export default TutorialNotice
