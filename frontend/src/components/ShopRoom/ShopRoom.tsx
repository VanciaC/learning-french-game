import room from '../../assets/shop/room.png'
import { GOODS, type ItemCode } from '../../shop/goods'
import type { Item } from '../../types/Item'
import './ShopRoom.css'

type ShopRoomProps = {
  items: Item[]
  selectedCode: ItemCode
  onSelect: (code: ItemCode) => void
}

function ShopRoom({ items, selectedCode, onSelect }: ShopRoomProps) {
  return (
    <div className="shop-room">
      <img className="shop-room-image" src={room} alt="" />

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
              aria-pressed={code === selectedCode}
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
