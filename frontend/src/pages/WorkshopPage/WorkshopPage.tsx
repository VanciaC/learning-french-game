import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import FurnitureList from '../../components/FurnitureList/FurnitureList'
import RoomLayout from '../../components/RoomLayout/RoomLayout'
import SewingPanel from '../../components/SewingPanel/SewingPanel'
import SewingScene from '../../components/SewingScene/SewingScene'
import StoragePanel from '../../components/StoragePanel/StoragePanel'
import Tabs from '../../components/Tabs/Tabs'
import WallpaperPicker from '../../components/WallpaperPicker/WallpaperPicker'
import WorkshopRoom from '../../components/WorkshopRoom/WorkshopRoom'
import { useWorkshop } from '../../hooks/useWorkshop'
import type { Garment } from '../../types/Sewing'
import { useSearchParams } from 'react-router'

type Corner = 'decor' | 'tool' | 'sewing' | 'storage'

const CORNERS: { id: Corner; name: string }[] = [
  { id: 'decor', name: 'Déco' },
  { id: 'tool', name: 'Matériel' },
  { id: 'sewing', name: 'Couture' },
  { id: 'storage', name: 'Réserve' },
]

const FIRST_GARMENT: Garment = {
  pattern: 'scrunchie',
  fabric: 'cotton',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: 'mustard',
}

function WorkshopPage() {
  const { user, updateCoins } = useAuth()
  const { items, wallpaper, error, busy, buy, move, decorate } = useWorkshop(updateCoins)
  const [searchParams] = useSearchParams()
  const [corner, setCorner] = useState<Corner>(searchParams.get('coin') === 'couture' ? 'sewing' : 'decor')
  const [garment, setGarment] = useState(FIRST_GARMENT)

  const isSewing = corner === 'sewing'
  const isStorage = corner === 'storage'
  const isDecor = corner === 'decor'
  const visibleItems = items.filter((item) => item.category === corner && (isDecor || item.owned))

  return (
    <RoomLayout
      title="Mon atelier"
      placeId="workshop"
      shortcut={{ path: '/mercerie', label: 'Aller à la mercerie' }}
      room={isSewing ? <SewingScene garment={garment} /> : <WorkshopRoom items={items} wallpaper={wallpaper} />}
    >
      <Tabs label="Coins de l’atelier" options={CORNERS} selectedId={corner} onSelect={setCorner} />

      {isSewing && <SewingPanel garment={garment} onChange={setGarment} />}
      {isStorage && <StoragePanel onCoinsChange={updateCoins} />}
      {!isSewing && !isStorage && (
        <>
          {error && <p role="alert">{error}</p>}
          {isDecor && <WallpaperPicker selectedCode={wallpaper} disabled={busy} onSelect={decorate} />}
          <FurnitureList
            items={visibleItems}
            coins={user?.coins ?? 0}
            busy={busy}
            onBuy={buy}
            onMove={move}
          />
        </>
      )}
    </RoomLayout>
  )
}

export default WorkshopPage
