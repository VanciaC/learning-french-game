import type { WallpaperItem } from '../../types/WorkshopItem'
import { WALLPAPERS, type WallpaperCode } from '../../workshop/wallpapers'
import '../FurnitureList/FurnitureList.css'
import './WallpaperList.css'

type WallpaperListProps = {
  wallpapers: WallpaperItem[]
  selectedCode: WallpaperCode
  coins: number
  busy: boolean
  onBuy: (itemId: number) => void
  onSelect: (code: WallpaperCode) => void
}

/** Même présentation que les meubles, mais un seul papier peut être au mur. */
function WallpaperList({ wallpapers, selectedCode, coins, busy, onBuy, onSelect }: WallpaperListProps) {
  return (
    <ul className="furniture-list" aria-label="Papiers peints">
      {wallpapers.map(({ id, code, name, effect, price, owned }) => (
        <li key={code}>
          <span className="wallpaper-sample" style={{ backgroundImage: `url(${WALLPAPERS[code].image})` }} />
          <div>
            <h3>{name}</h3>
            <p>{effect}</p>
          </div>

          {owned ? (
            <button
              type="button"
              aria-label={code === selectedCode ? `Au mur : ${name}` : `Poser : ${name}`}
              disabled={busy || code === selectedCode}
              onClick={() => onSelect(code)}
            >
              {code === selectedCode ? 'Au mur' : 'Poser'}
            </button>
          ) : (
            <button
              type="button"
              className="furniture-buy"
              aria-label={`Acheter : ${name}, ${price} sous`}
              disabled={busy || coins < price}
              onClick={() => onBuy(id)}
            >
              {price} sous
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

export default WallpaperList
