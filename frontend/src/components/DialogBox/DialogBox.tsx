import { Link } from 'react-router'
import { isTraining } from '../../exercises/ExerciseGame'
import { GAMES } from '../../exercises/games'
import { useHero } from '../../hero/HeroContext'
import type { Day } from '../../types/Day'
import type { Quest } from '../../types/Quest'
import { useSound } from '../../sound/SoundContext'
import { SLEEPY_GUIDE } from '../../tutorial/guide'
import { getHost } from '../../village/hosts'
import { SHOP_ASLEEP, type Place } from '../../village/places'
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
  onOpen?: () => void
}

function DialogDoor({ path, arrived, closedLabel, nightLabel, onOpen }: DialogDoorProps) {
  if (!path) return null
  if (closedLabel || !arrived) {
    return <button type="button" className="main-button" disabled>{closedLabel ?? 'En chemin…'}</button>
  }

  return (
    <Link className={nightLabel ? 'main-button night-button' : 'main-button'} to={path} onClick={onOpen}>
      {nightLabel ?? 'Entrer'}
    </Link>
  )
}

function DialogBox({ place, quest, error, day, arrived }: DialogBoxProps) {
  const { playEffect } = useSound()
  const { hero, portrait } = useHero()
  const game = GAMES.find(({ placeId }) => placeId === place.id)
  const night = game?.night
  const isNight = day?.isNight ?? false
  const isFree = game !== undefined && isTraining(game, isNight)
  const isClosed = !isFree && quest?.paidSeriesLeft === 0
  const isShopAsleep = isNight && place.id === 'shop'
  const host = isShopAsleep ? SLEEPY_GUIDE : getHost(place.id)
  const speaker = host ?? { name: hero.name, portrait }

  function getText(): string {
    if (isShopAsleep) return SHOP_ASLEEP
    if (quest && night && isClosed) return night.closed

    return quest && night && isNight ? night.story : place.text
  }

  function getNightLabel(): string | undefined {
    if (isShopAsleep) return 'Sonner à la porte'

    return isNight && quest ? night?.action : undefined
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
          closedLabel={isClosed ? 'Fini pour aujourd’hui' : null}
          nightLabel={getNightLabel()}
          onOpen={isShopAsleep ? () => playEffect('bell') : undefined}
        />
      </div>
    </section>
  )
}

export default DialogBox
