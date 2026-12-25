import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import DecorAisle from '../../components/DecorAisle/DecorAisle'
import ItemDetails from '../../components/ItemDetails/ItemDetails'
import ItemList from '../../components/ItemList/ItemList'
import MaterialAisle from '../../components/MaterialAisle/MaterialAisle'
import RoomLayout from '../../components/RoomLayout/RoomLayout'
import ShopRoom from '../../components/ShopRoom/ShopRoom'
import Speech from '../../components/Speech/Speech'
import Tabs from '../../components/Tabs/Tabs'
import { useDay } from '../../hooks/useDay'
import { useShop } from '../../hooks/useShop'
import type { ItemCode } from '../../shop/goods'
import { useMusic } from '../../sound/SoundContext'
import { GUIDE } from '../../tutorial/guide'
import { SHOP_CLOSED } from '../../village/places'

type Aisle = 'tools' | 'materials' | 'decor'

const AISLES: { id: Aisle; name: string }[] = [
  { id: 'tools', name: 'Outils' },
  { id: 'materials', name: 'Fils et tissus' },
  { id: 'decor', name: 'Déco' },
]

function ShopPage() {
  const { day } = useDay()
  const isNight = day?.isNight ?? false
  useMusic(isNight ? 'night' : 'shop')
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
    <RoomLayout
      title="La mercerie"
      placeId="shop"
      isNight={isNight}
      room={<ShopRoom items={items} selectedCode={selectedCode} isNight={isNight} onSelect={handleSelect} />}
    >
      {isNight ? (
        <>
          <Speech {...GUIDE} text={SHOP_CLOSED} />
          <Link className="main-button night-button" to="/atelier">Coudre à l’atelier</Link>
        </>
      ) : (
        <>
          <Tabs label="Rayons" options={AISLES} selectedId={aisle} onSelect={setAisle} />

          {aisle === 'materials' && <MaterialAisle coins={coins} onCoinsChange={updateCoins} />}
          {aisle === 'decor' && <DecorAisle coins={coins} onCoinsChange={updateCoins} />}
          {aisle === 'tools' && (
            <>
              {error && <p role="alert">{error}</p>}
              {selected && <ItemDetails item={selected} coins={coins} buying={buying} onBuy={buy} />}
              <ItemList items={items} selectedCode={selectedCode} onSelect={setSelectedCode} />
            </>
          )}
        </>
      )}
    </RoomLayout>
  )
}

export default ShopPage
