import basicMachine from '../../assets/workshop/machine-basic.png'
import emptyShelf from '../../assets/workshop/shelf-empty.png'
import nightWindow from '../../assets/workshop/window-night.png'
import type { Material } from '../../types/Material'
import type { Furnishing } from '../../types/WorkshopItem'
import type { Corner } from '../../workshop/corners'
import { FURNITURE } from '../../workshop/furniture'
import { WALLPAPERS, type WallpaperCode } from '../../workshop/wallpapers'
import ShelfStock from '../ShelfStock/ShelfStock'
import './WorkshopRoom.css'

type WorkshopRoomProps = {
  items: Furnishing[]
  materials: Material[]
  wallpaper: WallpaperCode
  isNight?: boolean
  onOpen: (corner: Corner) => void
}

function WorkshopRoom({ items, materials, wallpaper, isNight = false, onOpen }: WorkshopRoomProps) {
  return (
    <div className="workshop-room">
      <img className="workshop-wall" src={WALLPAPERS[wallpaper].image} alt="" />
      {isNight && <img className="workshop-window" src={nightWindow} alt="" />}

      {FURNITURE.map(({ code, image, ...position }) => {
        const item = items.find((candidate) => candidate.code === code)

        /** La vieille machine reste sur la table tant que la nouvelle n'y est pas. */
        if (item && code === 'machine') {
          return (
            <button
              key={code}
              type="button"
              className="furniture furniture-door"
              style={position}
              title="Coudre"
              onClick={() => onOpen('sewing')}
            >
              <img
                src={item.placed ? image : basicMachine}
                alt={`${item.placed ? item.name : 'Vieille machine à coudre'} : ouvrir la couture`}
              />
            </button>
          )
        }

        if (!item?.placed) return null

        if (code === 'shelf') {
          return (
            <button
              key={code}
              type="button"
              className="furniture furniture-door"
              style={position}
              title="Voir la réserve"
              onClick={() => onOpen('storage')}
            >
              <img src={emptyShelf} alt={`${item.name} : ouvrir la réserve`} />
              <ShelfStock materials={materials} />
            </button>
          )
        }

        if (code === 'jar') {
          return (
            <button
              key={code}
              type="button"
              className="furniture furniture-door"
              style={position}
              title="Voir la réserve"
              onClick={() => onOpen('storage')}
            >
              <img src={image} alt={`${item.name} : ouvrir la réserve`} />
            </button>
          )
        }

        const isLit = isNight && code === 'garland'

        return <img key={code} className={isLit ? 'furniture furniture-lit' : 'furniture'} src={image} alt={item.name} style={position} />
      })}
    </div>
  )
}

export default WorkshopRoom
