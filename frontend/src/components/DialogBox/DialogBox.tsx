import { Link } from 'react-router'
import portrait from '../../assets/village/portrait.png'
import type { Quest } from '../../types/Quest'
import type { Place } from '../../village/places'
import Coins from '../Coins/Coins'
import './DialogBox.css'

type DialogBoxProps = {
  place: Place
  quest?: Quest
  error: string | null
  arrived: boolean
}

function DialogBox({ place, quest, error, arrived }: DialogBoxProps) {
  return (
    <section className="dialog-box" aria-live="polite">
      <img className="dialog-portrait" src={portrait} alt="" />

      <div className="dialog-text">
        {quest && <small>{place.name} · {quest.skill}</small>}
        <h2>{quest ? quest.title : place.name}</h2>
        <p>{quest ? quest.description : place.text}</p>
        {error && <p role="alert">{error}</p>}
      </div>

      {quest && (
        <div className="dialog-actions">
          <Coins amount={quest.rewardCoins} />
          {quest.completed && <p>✓ Terminée</p>}
        </div>
      )}

      {place.path && (
        <div className="dialog-actions">
          {arrived ? (
            <Link className="main-button" to={place.path}>Entrer</Link>
          ) : (
            <button type="button" className="main-button" disabled>En chemin…</button>
          )}
        </div>
      )}
    </section>
  )
}

export default DialogBox
