import { GOODS, type ItemCode } from '../../shop/goods'
import type { Item } from '../../types/Item'
import './ItemList.css'

type ItemListProps = {
  items: Item[]
  selectedCode: ItemCode
  onSelect: (code: ItemCode) => void
}

function ItemList({ items, selectedCode, onSelect }: ItemListProps) {
  return (
    <ul className="item-list">
      {items.map((item) => (
        <li key={item.code}>
          <button
            type="button"
            className={item.owned ? 'item-owned' : undefined}
            aria-label={item.owned ? `${item.name}, déjà acheté` : `${item.name}, ${item.price} sous`}
            aria-pressed={item.code === selectedCode}
            onClick={() => onSelect(item.code)}
          >
            <img src={GOODS[item.code].image} alt="" />
            {item.owned ? 'À toi' : item.price}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default ItemList
