import { Link } from 'react-router'
import { isTraining } from '../../exercises/ExerciseGame'
import { GAMES } from '../../exercises/games'
import { useHero } from '../../hero/HeroContext'
import type { Day } from '../../types/Day'
import type { Quest } from '../../types/Quest'
import { getHost } from '../../village/hosts'
import { SHOP_CLOSED, type Place } from '../../village/places'
import Coins from '../Coins/Coins'
import DailyTickets from '../DailyTickets/DailyTickets'
import Speech from '../Speech/Speech'
import './DialogBox.css'

type DialogBoxProps = {
  place: Place
  quest?: Quest
  error: string | null
  /** null tant qu'on ne sait pas s'il fait nuit. */
  day: Day | null
  arrived: boolean
}

type DialogDoorProps = {
  path?: string
  arrived: boolean
  /** Ce que dit la pancarte, ou null si c'est ouvert. */
  closedLabel: string | null
  nightLabel?: string
}

function DialogDoor({ path, arrived, closedLabel, nightLabel }: DialogDoorProps) {
  if (!path) return null
  if (closedLabel || !arrived) {
    return <button type="button" className="main-button" disabled>{closedLabel ?? 'En chemin…'}</button>
  }

  return <Link className={nightLabel ? 'main-button night-button' : 'main-button'} to={path}>{nightLabel ?? 'Entrer'}</Link>
}

function DialogBox({ place, quest, error, day, arrived }: DialogBoxProps) {
  const { hero, portrait } = useHero()
  const speaker = getHost(place.id) ?? { name: hero.name, portrait }
  const game = GAMES.find(({ placeId }) => placeId === place.id)
  const night = game?.night
  const isNight = day?.isNight ?? false
  const isFree = game !== undefined && isTraining(game, isNight)
  const isClosed = !isFree && quest?.paidSeriesLeft === 0
  const isShopAsleep = isNight && place.id === 'shop'

  function getText(): string {
    if (isShopAsleep) return SHOP_CLOSED
    if (quest && night && isClosed) return night.closed

    return quest && night && isNight ? night.story : place.text
  }

  return (
    <section className="dialog-box" aria-live="polite">
      <div className="dialog-text">
        <h2>{quest ? quest.title : place.name}</h2>
        <Speech {...speaker} text={getText()} />
        {error && <p role="alert">{error}</p>}
      </div>

      <div className="dialog-actions">
        {quest && !isClosed && !isFree && (
          <>
            <Coins amount={quest.nextRewardCoins} />
            <DailyTickets left={quest.paidSeriesLeft} total={quest.paidSeriesPerDay} />
          </>
        )}
        {isClosed && (
          <p className="dialog-night">
            {game?.isExam ? 'Un examen par jour. Le prochain t’attend demain, à partir de 4 h.' : 'Tu pourras t’y entraîner sans limite à la tombée de la nuit.'}
          </p>
        )}

        <DialogDoor
          path={place.path}
          arrived={arrived}
          closedLabel={isClosed ? 'Fini pour aujourd’hui' : isShopAsleep ? 'Fermée jusqu’au matin' : null}
          nightLabel={isNight && quest ? night?.action : undefined}
        />
      </div>
    </section>
  )
}

export default DialogBox
