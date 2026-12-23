import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import ItemDetails from '../../components/ItemDetails/ItemDetails'
import ItemList from '../../components/ItemList/ItemList'
import ShopRoom from '../../components/ShopRoom/ShopRoom'
import { useShop } from '../../hooks/useShop'
import type { ItemCode } from '../../shop/goods'
import './ShopPage.css'

function ShopPage() {
  const { user, updateCoins } = useAuth()
  const { items, error, buying, buy } = useShop(updateCoins)
  const [selectedCode, setSelectedCode] = useState<ItemCode>('scissors')

  const coins = user?.coins ?? 0
  const selected = items.find((item) => item.code === selectedCode)

  return (
    <div className="shop">
      <ShopRoom items={items} selectedCode={selectedCode} onSelect={setSelectedCode} />

      <div className="shop-panel">
        <div className="shop-title">
          <h2>La mercerie</h2>
          <Link to="/">Retour au village</Link>
        </div>
        {error && <p role="alert">{error}</p>}
        {selected && <ItemDetails item={selected} coins={coins} buying={buying} onBuy={buy} />}
        <ItemList items={items} selectedCode={selectedCode} onSelect={setSelectedCode} />
      </div>
    </div>
  )
}

export default ShopPage
