import { useRef, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import FurnitureList from '../../components/FurnitureList/FurnitureList'
import GarmentRack from '../../components/GarmentRack/GarmentRack'
import GarmentsPanel from '../../components/GarmentsPanel/GarmentsPanel'
import ProgressPanel from '../../components/ProgressPanel/ProgressPanel'
import ProgressWall from '../../components/ProgressWall/ProgressWall'
import RoomLayout from '../../components/RoomLayout/RoomLayout'
import SewingPanel from '../../components/SewingPanel/SewingPanel'
import SewingScene from '../../components/SewingScene/SewingScene'
import StoragePanel from '../../components/StoragePanel/StoragePanel'
import Tabs from '../../components/Tabs/Tabs'
import WallpaperPicker from '../../components/WallpaperPicker/WallpaperPicker'
import WorkshopRoom from '../../components/WorkshopRoom/WorkshopRoom'
import { useDay } from '../../hooks/useDay'
import { useGarments } from '../../hooks/useGarments'
import { useMaterials } from '../../hooks/useMaterials'
import { useProgress } from '../../hooks/useProgress'
import { useWorkshop } from '../../hooks/useWorkshop'
import { FIRST_CHAPTER, type Chapter } from '../../progress/chapters'
import type { Garment } from '../../types/Sewing'
import { CORNERS, getLinkedCorner, type Corner } from '../../workshop/corners'
import { FREE_WALLPAPERS } from '../../workshop/wallpapers'
import { useNavigate, useSearchParams } from 'react-router'
import { useMusic } from '../../sound/SoundContext'

const FIRST_GARMENT: Garment = {
  pattern: 'scrunchie',
  fabric: 'cotton',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: 'mustard',
}

function WorkshopPage() {
  const { day } = useDay()
  const isNight = day?.isNight ?? false
  const navigate = useNavigate()
  useMusic(isNight ? 'night' : 'workshop')
  const { user, updateCoins } = useAuth()
  const { items, wallpapers, wallpaper, error, busy, buy, move, decorate } = useWorkshop(updateCoins)
  const storage = useMaterials(updateCoins)
  const [searchParams] = useSearchParams()
  const [corner, setCorner] = useState<Corner>(() => getLinkedCorner(searchParams.get('coin')))
  const [garment, setGarment] = useState(FIRST_GARMENT)
  const garments = useGarments(updateCoins)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const progress = useProgress()
  const [chapter, setChapter] = useState(FIRST_CHAPTER)
  const wallRef = useRef<HTMLDivElement>(null)

  /** Coudre utilise des matières : on relit le stock en quittant la couture. */
  function openCorner(next: Corner) {
    setCorner(next)
    if (corner === 'sewing') storage.reload()
  }

  /** Sur un téléphone, le mur est au-dessus des catégories : on remonte pour le voir. */
  function openChapter(next: Chapter) {
    setChapter(next)
    wallRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const coins = user?.coins ?? 0
  const isSewing = corner === 'sewing'
  const isStorage = corner === 'storage'
  const isDecor = corner === 'decor'
  const isGarments = corner === 'garments'
  const isProgress = corner === 'progress'
  const isRoom = !isSewing && !isGarments && !isProgress
  const creations = garments.workbench?.creations ?? []
  const started = creations.filter(({ currentStep }) => currentStep !== null).length
  const ownedWallpapers = [
    ...FREE_WALLPAPERS,
    ...wallpapers.filter(({ owned }) => owned).map(({ code }) => code),
  ]
  const visibleItems = items.filter((item) => item.category === corner && (isDecor || item.owned))

  return (
    <RoomLayout
      title="Mon atelier"
      placeId="workshop"
      isNight={isNight}
      room={
        <>
          {isSewing && <SewingScene garment={garment} onBack={() => openCorner('decor')} />}
          {isGarments && (
            <GarmentRack
              creations={creations}
              capacity={garments.workbench?.capacity ?? 1}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          )}
          {isProgress && <ProgressWall ref={wallRef} chapter={chapter} themes={progress.themes ?? []} />}
          {isRoom && (
            <WorkshopRoom
              items={items}
              materials={storage.store?.materials ?? []}
              wallpaper={wallpaper}
              isNight={isNight}
              onOpen={openCorner}
            />
          )}
        </>
      }
    >
      <Tabs label="Coins de l’atelier" options={CORNERS} selectedId={corner} onSelect={openCorner} />

      {isSewing && (
        <SewingPanel
          garment={garment}
          coins={coins}
          isBenchFull={garments.workbench !== null && started >= garments.workbench.capacity}
          isNight={isNight}
          onCoinsChange={updateCoins}
          onChange={setGarment}
          onStart={(id) => navigate(`/atelier/creations/${id}`)}
          onOpenGarments={() => openCorner('garments')}
        />
      )}
      {isGarments && garments.error && <p role="alert">{garments.error}</p>}
      {isGarments && garments.workbench && (
        <GarmentsPanel
          workbench={garments.workbench}
          lastSale={garments.lastSale}
          selectedId={selectedId}
          isNight={isNight}
          busy={garments.busy}
          onSell={garments.sell}
          onAbandon={garments.abandon}
          onSew={() => openCorner('sewing')}
        />
      )}
      {isStorage && <StoragePanel storage={storage} />}
      {isProgress && progress.error && <p role="alert">{progress.error}</p>}
      {isProgress && progress.themes && (
        <ProgressPanel themes={progress.themes} chapter={chapter} isNight={isNight} onSelect={openChapter} />
      )}
      {isRoom && !isStorage && (
        <>
          {error && <p role="alert">{error}</p>}
          {isDecor && (
            <WallpaperPicker
              codes={ownedWallpapers}
              selectedCode={wallpaper}
              disabled={busy}
              onSelect={decorate}
            />
          )}
          <FurnitureList
            items={visibleItems}
            coins={coins}
            busy={busy}
            isShopClosed={isNight}
            onBuy={buy}
            onMove={move}
          />
        </>
      )}
    </RoomLayout>
  )
}

export default WorkshopPage
