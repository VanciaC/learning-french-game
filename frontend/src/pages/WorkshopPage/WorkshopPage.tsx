import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import FurnitureList from '../../components/FurnitureList/FurnitureList'
import RoomLayout from '../../components/RoomLayout/RoomLayout'
import Tabs from '../../components/Tabs/Tabs'
import WallpaperPicker from '../../components/WallpaperPicker/WallpaperPicker'
import WorkshopRoom from '../../components/WorkshopRoom/WorkshopRoom'
import { useWorkshop } from '../../hooks/useWorkshop'
import type { ItemCategory } from '../../types/Item'

const TABS: { id: ItemCategory; name: string }[] = [
  { id: 'decor', name: 'Déco' },
  { id: 'tool', name: 'Matériel' },
]

function WorkshopPage() {
  const { user, updateCoins } = useAuth()
  const { items, wallpaper, error, busy, buy, move, decorate } = useWorkshop(updateCoins)
  const [category, setCategory] = useState<ItemCategory>('decor')

  const isDecor = category === 'decor'
  const visibleItems = items.filter((item) => item.category === category && (isDecor || item.owned))

  return (
    <RoomLayout
        title="Mon atelier"
        placeId="workshop"
        room={<WorkshopRoom items={items} wallpaper={wallpaper} />}
    >
      <Tabs label="Objets" options={TABS} selectedId={category} onSelect={setCategory} />
      {error && <p role="alert">{error}</p>}
      {isDecor && <WallpaperPicker selectedCode={wallpaper} disabled={busy} onSelect={decorate} />}

      <FurnitureList
        items={visibleItems}
        coins={user?.coins ?? 0}
        busy={busy}
        onBuy={buy}
        onMove={move}
      />

      {!isDecor && <Link className="main-button" to="/mercerie">Acheter des outils à la mercerie</Link>}
    </RoomLayout>
  )
}

export default WorkshopPage
