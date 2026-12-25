import type { Furnishing } from '../../types/WorkshopItem'
import { getFurnitureImage } from '../../workshop/furniture'
import './FurnitureList.css'

type FurnitureListProps = {
  items: Furnishing[]
  coins: number
  busy: boolean
  /** La nuit, on ne peut rien acheter. */
  isShopClosed?: boolean
  onBuy: (itemId: number) => void
  onMove: (itemId: number, placed: boolean) => void
}

function FurnitureList({ items, coins, busy, isShopClosed = false, onBuy, onMove }: FurnitureListProps) {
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
              disabled={busy || isShopClosed || coins < item.price}
              title={isShopClosed ? 'La nuit, Lucette ne vend ni outils ni déco' : undefined}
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
