import { useEffect, useRef, type CSSProperties } from 'react'
import nightImage from '../../assets/village/map-night.png'
import mapImage from '../../assets/village/map.png'
import type { Quest } from '../../types/Quest'
import { getPlace, MAP, PLACES, type PlaceId } from '../../village/places'
import type { Walk } from '../../village/useWalk'
import Ambience from '../Ambience/Ambience'
import PixelClock from '../PixelClock/PixelClock'
import './VillageMap.css'

type VillageMapProps = {
  isNight: boolean
  /** On vient de laisser tomber la nuit : elle arrive doucement, une seule fois. */
  isNightFalling: boolean
  quests: Quest[]
  selectedId: PlaceId
  /** Le lieu que montre la flèche du tutoriel. */
  guidedId?: PlaceId
  walk: Walk
  onSelect: (id: PlaceId) => void
}

/** Sous les pieds du personnage quand il est devant la porte : l'étiquette ne le cache pas. */
const NAME_BELOW_DOOR = 10

const percentX = (x: number) => `${(x / MAP.width) * 100}%`
const percentY = (y: number) => `${(y / MAP.height) * 100}%`

/** Un seul par jour : c'est l'examen. On peut le passer même la nuit. */
function isExam({ paidSeriesPerDay }: Quest): boolean {
  return paidSeriesPerDay === 1
}

function getStatus(quest: Quest, isNight: boolean): string {
  const { paidSeriesLeft } = quest

  if (isExam(quest)) return paidSeriesLeft === 1 ? 'examen du jour' : 'examen passé'
  if (isNight) return 'ouvert pour s’entraîner'
  if (paidSeriesLeft === 0) return 'fini pour aujourd’hui'

  return paidSeriesLeft === 1 ? 'encore 1 série' : `encore ${paidSeriesLeft} séries`
}

function VillageMap({ isNight, isNightFalling, quests, selectedId, guidedId, walk, onSelect }: VillageMapProps) {
  const viewRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const view = viewRef.current
    if (!view) return

    const { area } = getPlace(selectedId)
    const centerX = (area.x + area.width / 2) / MAP.width
    const centerY = (area.y + area.height / 2) / MAP.height
    view.scrollTo({
      left: centerX * view.scrollWidth - view.clientWidth / 2,
      top: centerY * view.scrollHeight - view.clientHeight * 0.45,
    })
  }, [selectedId])

  return (
    <div className="village-view" ref={viewRef}>
      <div className={isNight ? 'village-land village-asleep' : 'village-land'}>
        <img className="village-image" src={mapImage} alt="" />
        {isNight && <img className={isNightFalling ? 'village-image village-night village-night-falling' : 'village-image village-night'} src={nightImage} alt="" />}
        <PixelClock radius={8} className="academy-tower-clock" />

        {PLACES.map(({ id, name, area, door }) => {
          const quest = quests.find((candidate) => candidate.place === id)
          const status = quest ? getStatus(quest, isNight) : isNight && id === 'shop' && 'sonnette de nuit'

          return (
            <button
              key={id}
              type="button"
              className={`place place-${id}`}
              aria-label={status ? `${name}, ${status}` : name}
              aria-pressed={id === selectedId}
              onClick={() => onSelect(id)}
              style={{
                left: percentX(area.x),
                top: percentY(area.y),
                width: percentX(area.width),
                height: percentY(area.height),
              }}
            >
              {id === guidedId ? (
                <span className="guide-arrow" />
              ) : (
                quest && (!isNight || isExam(quest)) && <span className="task-sign" style={{ '--left': quest.paidSeriesLeft } as CSSProperties} />
              )}
              <span className="place-name" style={{ top: `${((door.y + NAME_BELOW_DOOR - area.y) / area.height) * 100}%` }}>
                {name}
                {status && <small>{status}</small>}
              </span>
            </button>
          )
        })}

        <div
          className={walk.seconds > 0 ? 'hero hero-walking' : 'hero'}
          style={{
            left: percentX(walk.position.x),
            top: percentY(walk.position.y),
            transitionDuration: `${walk.seconds}s`,
          }}
        >
          <div className={walk.facingLeft ? 'hero-sprite hero-left' : 'hero-sprite'} />
        </div>
        <Ambience id="village" isNight={isNight} width={MAP.width} />
      </div>
    </div>
  )
}

export default VillageMap
