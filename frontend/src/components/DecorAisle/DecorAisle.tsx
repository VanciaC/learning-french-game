import { useWorkshop } from '../../hooks/useWorkshop'
import FurnitureList from '../FurnitureList/FurnitureList'
import WallpaperList from '../WallpaperList/WallpaperList'
import './DecorAisle.css'

type DecorAisleProps = {
  coins: number
  onCoinsChange: (coins: number) => void
}

/** Le rayon déco de la mercerie : les papiers peints, puis la même liste que dans l'atelier. */
function DecorAisle({ coins, onCoinsChange }: DecorAisleProps) {
  const { items, wallpapers, wallpaper, error, busy, buy, move, decorate } = useWorkshop(onCoinsChange)
  const decor = items.filter(({ category }) => category === 'decor')

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <h3 className="decor-title">Papiers peints</h3>
      <WallpaperList
        wallpapers={wallpapers}
        selectedCode={wallpaper}
        coins={coins}
        busy={busy}
        onBuy={buy}
        onSelect={decorate}
      />
      <h3 className="decor-title">Décorations</h3>
      <FurnitureList items={decor} coins={coins} busy={busy} onBuy={buy} onMove={move} />
    </>
  )
}

export default DecorAisle
