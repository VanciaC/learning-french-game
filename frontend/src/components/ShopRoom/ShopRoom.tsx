import room from '../../assets/shop/room.png'
import nightWindow from '../../assets/shop/window-night.png'
import { GOODS, type ItemCode } from '../../shop/goods'
import type { Item } from '../../types/Item'
import './ShopRoom.css'

type ShopRoomProps = {
  items: Item[]
  selectedCode: ItemCode
  /** La nuit, les outils restent dans la vitrine : on ne peut pas les choisir. */
  isNight?: boolean
  onSelect: (code: ItemCode) => void
}

function ShopRoom({ items, selectedCode, isNight = false, onSelect }: ShopRoomProps) {
  return (
    <div className="shop-room">
      <img className="shop-room-image" src={room} alt="" />
      {isNight && <img className="shop-window" src={nightWindow} alt="" />}

      {items
        .filter((item) => !item.owned)
        .map(({ code, name }) => {
          const { image, ...position } = GOODS[code]

          return (
            <button
              key={code}
              type="button"
              className="good"
              aria-label={name}
              aria-pressed={!isNight && code === selectedCode}
              disabled={isNight}
              onClick={() => onSelect(code)}
              style={position}
            >
              <img src={image} alt="" />
            </button>
          )
        })}
    </div>
  )
}

export default ShopRoom
