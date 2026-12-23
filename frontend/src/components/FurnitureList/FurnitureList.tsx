import type { WorkshopItem } from '../../types/WorkshopItem'
import { getFurnitureImage } from '../../workshop/furniture'
import './FurnitureList.css'

type FurnitureListProps = {
  items: WorkshopItem[]
  coins: number
  busy: boolean
  onBuy: (itemId: number) => void
  onMove: (itemId: number, placed: boolean) => void
}

function FurnitureList({ items, coins, busy, onBuy, onMove }: FurnitureListProps) {
  return (
    <ul className="furniture-list">
      {items.map((item) => (
        <li key={item.code}>
          <img className={`furniture-thumb-${item.code}`} src={getFurnitureImage(item.code)} alt="" />
          <div>
            <h3>{item.name}</h3>
            <p>{item.effect}</p>
          </div>

          {item.owned ? (
            <button
              type="button"
              aria-label={`${item.placed ? 'Ranger' : 'Poser'} : ${item.name}`}
              disabled={busy}
              onClick={() => onMove(item.id, !item.placed)}
            >
              {item.placed ? 'Ranger' : 'Poser'}
            </button>
          ) : (
            <button
              type="button"
              className="furniture-buy"
              aria-label={`Acheter : ${item.name}, ${item.price} sous`}
              disabled={busy || coins < item.price}
              onClick={() => onBuy(item.id)}
            >
              {item.price} sous
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

export default FurnitureList
