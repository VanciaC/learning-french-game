import { useEffect, useRef } from 'react'
import mapImage from '../../assets/village/map.png'
import type { Quest } from '../../types/Quest'
import { getPlace, MAP, PLACES, type PlaceId } from '../../village/places'
import type { Walk } from '../../village/useWalk'
import './VillageMap.css'

type VillageMapProps = {
  quests: Quest[]
  selectedId: PlaceId
  walk: Walk
  onSelect: (id: PlaceId) => void
}

const percentX = (x: number) => `${(x / MAP.width) * 100}%`
const percentY = (y: number) => `${(y / MAP.height) * 100}%`

function VillageMap({ quests, selectedId, walk, onSelect }: VillageMapProps) {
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
      <div className="village-land">
        <img className="village-image" src={mapImage} alt="" />

        {PLACES.map(({ id, name, area }) => {
          const quest = quests.find((candidate) => candidate.place === id)
          const status = quest && (quest.completed ? 'quête terminée' : 'quête du jour')

          return (
            <button
              key={id}
              type="button"
              className="place"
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
              {quest && <span className={quest.completed ? 'marker marker-done' : 'marker'} />}
              <span className="place-name">{name}</span>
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
      </div>
    </div>
  )
}

export default VillageMap
