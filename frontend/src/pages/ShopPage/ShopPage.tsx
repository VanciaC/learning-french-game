import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import ItemDetails from '../../components/ItemDetails/ItemDetails'
import ItemList from '../../components/ItemList/ItemList'
import MaterialAisle from '../../components/MaterialAisle/MaterialAisle'
import ShopRoom from '../../components/ShopRoom/ShopRoom'
import { useShop } from '../../hooks/useShop'
import type { ItemCode } from '../../shop/goods'
import './ShopPage.css'

type Aisle = 'tools' | 'materials'

function ShopPage() {
  const { user, updateCoins } = useAuth()
  const { items, error, buying, buy } = useShop(updateCoins)
  const [selectedCode, setSelectedCode] = useState<ItemCode>('scissors')
  const [aisle, setAisle] = useState<Aisle>('tools')

  const coins = user?.coins ?? 0
  const selected = items.find((item) => item.code === selectedCode)

  function handleSelect(code: ItemCode) {
    setSelectedCode(code)
    setAisle('tools')
  }

  return (
    <div className="shop">
      <ShopRoom items={items} selectedCode={selectedCode} onSelect={handleSelect} />

      <div className="shop-panel">
        <div className="shop-title">
          <h2>La mercerie</h2>
          <Link to="/">Retour au village</Link>
        </div>

        <div className="shop-aisles" role="group" aria-label="Rayons">
          <button type="button" aria-pressed={aisle === 'tools'} onClick={() => setAisle('tools')}>
            Outils
          </button>
          <button type="button" aria-pressed={aisle === 'materials'} onClick={() => setAisle('materials')}>
            Fils et tissus
          </button>
        </div>

        {aisle === 'materials' ? (
          <MaterialAisle coins={coins} onCoinsChange={updateCoins} />
        ) : (
          <>
            {error && <p role="alert">{error}</p>}
            {selected && <ItemDetails item={selected} coins={coins} buying={buying} onBuy={buy} />}
            <ItemList items={items} selectedCode={selectedCode} onSelect={setSelectedCode} />
          </>
        )}
      </div>
    </div>
  )
}

export default ShopPage
