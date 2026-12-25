import { Link } from 'react-router'
import { GAMES } from '../../exercises/games'
import { useHero } from '../../hero/HeroContext'
import type { Quest } from '../../types/Quest'
import { getHost } from '../../village/hosts'
import type { Place } from '../../village/places'
import Coins from '../Coins/Coins'
import DailyTickets from '../DailyTickets/DailyTickets'
import Speech from '../Speech/Speech'
import './DialogBox.css'

type DialogBoxProps = {
  place: Place
  quest?: Quest
  error: string | null
  arrived: boolean
}

function DialogBox({ place, quest, error, arrived }: DialogBoxProps) {
  const { hero, portrait } = useHero()
  const speaker = getHost(place.id) ?? { name: hero.name, portrait }
  const night = GAMES.find(({ placeId }) => placeId === place.id)?.night
  const isClosed = quest?.paidSeriesLeft === 0
  const text = quest?.description ?? place.text

  return (
    <section className="dialog-box" aria-live="polite">
      <div className="dialog-text">
        <h2>{quest ? quest.title : place.name}</h2>
        <Speech {...speaker} text={isClosed && night ? night.closed : text} />
        {error && <p role="alert">{error}</p>}
      </div>

      <div className="dialog-actions">
        {quest && !isClosed && <Coins amount={quest.rewardCoins} />}
        {quest && !isClosed && <DailyTickets left={quest.paidSeriesLeft} />}

        {isClosed && night && place.path && (
          <>
            <button type="button" className="main-button" disabled>Fermé jusqu’à demain</button>
            {arrived && <Link className="main-button night-button" to={place.path}>{night.action}</Link>}
          </>
        )}

        {!isClosed && place.path && (
          arrived ? (
            <Link className="main-button" to={place.path}>Entrer</Link>
          ) : (
            <button type="button" className="main-button" disabled>En chemin…</button>
          )
        )}
      </div>
    </section>
  )
}

export default DialogBox
