import type { WorkshopItem } from '../../types/WorkshopItem'
import { FURNITURE } from '../../workshop/furniture'
import { WALLPAPERS, type WallpaperCode } from '../../workshop/wallpapers'
import './WorkshopRoom.css'

type WorkshopRoomProps = {
  items: WorkshopItem[]
  wallpaper: WallpaperCode
}

function WorkshopRoom({ items, wallpaper }: WorkshopRoomProps) {
  return (
    <div className="workshop-room">
      <img className="workshop-wall" src={WALLPAPERS[wallpaper].image} alt="" />

      {FURNITURE.map(({ code, image, ...position }) => {
        const item = items.find((candidate) => candidate.code === code)
        if (!item?.placed) return null

        return <img key={code} className="furniture" src={image} alt={item.name} style={position} />
      })}
    </div>
  )
}

export default WorkshopRoom
