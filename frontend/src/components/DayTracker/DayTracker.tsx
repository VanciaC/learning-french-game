import { useId, useState } from 'react'
import moon from '../../assets/ui/sky-night.png'
import sun from '../../assets/ui/sky-sun.png'
import sunset from '../../assets/ui/sky-sunset.png'
import type { Day } from '../../types/Day'
import { getPlace, type PlaceId } from '../../village/places'
import ClosingDialog from '../ClosingDialog/ClosingDialog'
import './DayTracker.css'

type DayTrackerProps = {
  day: Day
  onSelect: (id: PlaceId) => void
  onEndDay: () => void
}

function getTitle({ isNight, placesLeft }: Day): string {
  if (isNight) return 'C’est la nuit'
  if (placesLeft.length === 0) return 'Tournée finie !'

  return placesLeft.length === 1 ? 'Encore 1 lieu avant la nuit' : `Encore ${placesLeft.length} lieux avant la nuit`
}

function getSky({ isNight, placesLeft }: Day): string {
  if (isNight) return moon

  return placesLeft.length === 0 ? sunset : sun
}

/** Le ciel du village, dans un coin de la carte : où en est la tournée, et ce que la nuit change. */
function DayTracker({ day, onSelect, onEndDay }: DayTrackerProps) {
  const id = useId()
  const [isClosing, setIsClosing] = useState(false)
  const { isNight, placesLeft } = day
  const isDone = !isNight && placesLeft.length === 0

  return (
    <div className={isDone ? 'day-tracker day-done' : 'day-tracker'}>
      <button type="button" className="day-sky" popoverTarget={id}>
        <img src={getSky(day)} alt="" width={44} height={44} />
        <span>{getTitle(day)}</span>
      </button>

      <section id={id} popover="auto" className="day-sheet" aria-label="La journée au village">
        {isNight ? (
          <p>Tous les lieux sont ouverts pour t’entraîner, sans limite et sans sous. Seul l’examen de l’académie reste payé, une fois par jour. À la mercerie, sonne pour des tissus, du fil ou des boutons : ils coûtent 20 % de plus. Les outils, la déco et les clientes attendent le matin. Le jour se lève à 4 h.</p>
        ) : (
          <p>Finis une série dans chaque lieu où l’on apprend, et tu pourras laisser tomber la nuit : ils rouvrent alors pour s’entraîner sans limite. Le champ et l’académie ne comptent pas, tu y vas quand tu veux. Une nouvelle journée commence chaque matin à 4 h.</p>
        )}
        {placesLeft.length > 0 && (
          <ul aria-label="Lieux de la tournée">
            {placesLeft.map((placeId) => (
              <li key={placeId}>
                <button type="button" popoverTarget={id} popoverTargetAction="hide" onClick={() => onSelect(placeId)}>
                  {getPlace(placeId).name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {isDone && (
        <button
          type="button"
          className="main-button night-button day-end"
          title="La nuit, plus aucune série n’est payée"
          onClick={() => setIsClosing(true)}
        >
          Laisser tomber la nuit
        </button>
      )}
      {isClosing && <ClosingDialog onEndDay={onEndDay} onClose={() => setIsClosing(false)} />}
    </div>
  )
}

export default DayTracker
