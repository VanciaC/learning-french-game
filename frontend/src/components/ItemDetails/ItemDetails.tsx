import { GOODS } from '../../shop/goods'
import type { Item } from '../../types/Item'
import Coins from '../Coins/Coins'
import './ItemDetails.css'

type ItemDetailsProps = {
  item: Item
  coins: number
  buying: boolean
  onBuy: (itemId: number) => void
}

function ItemDetails({ item, coins, buying, onBuy }: ItemDetailsProps) {
  const missing = item.price - coins

  return (
    <section className="item-details" aria-live="polite">
      <img src={GOODS[item.code].image} alt="" />
      <h3>{item.name}</h3>
      <p>{item.description}</p>
      <p className="item-effect">{item.effect}</p>

      {item.owned ? (
        <p>✓ Déjà dans ton atelier</p>
      ) : (
        <>
          <Coins amount={item.price} />
          <button
            type="button"
            className="main-button"
            disabled={buying || missing > 0}
            onClick={() => onBuy(item.id)}
          >
            {missing > 0 ? `Il te manque ${missing} ${missing > 1 ? 'sous' : 'sou'}` : 'Acheter'}
          </button>
        </>
      )}
    </section>
  )
}

export default ItemDetails
