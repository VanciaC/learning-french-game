import { useId, type ReactNode } from 'react'
import rulesIcon from '../../assets/rules.png'
import portrait from '../../assets/village/portrait.png'
import './InfoBubble.css'

type InfoBubbleProps = {
  title: string
  children: ReactNode
}

/** Le navigateur ouvre et ferme la bulle tout seul (attribut popover) : clic à côté et touche Échap compris. */
function InfoBubble({ title, children }: InfoBubbleProps) {
  const id = useId()

  return (
    <>
      <button type="button" className="info-button" popoverTarget={id} aria-label={title} title={title}>
        <img src={rulesIcon} alt="" width={44} height={44} />
      </button>

      <section id={id} popover="auto" className="info-bubble" aria-label={title}>
        <img className="info-portrait" src={portrait} alt="" />
        <div className="info-text">
          <h3>{title}</h3>
          {children}
        </div>
        <button type="button" className="main-button" popoverTarget={id} popoverTargetAction="hide">
          J’ai compris
        </button>
      </section>
    </>
  )
}

export default InfoBubble
