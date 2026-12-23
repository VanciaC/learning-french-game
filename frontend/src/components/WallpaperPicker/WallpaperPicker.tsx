import { WALLPAPER_CODES, WALLPAPERS, type WallpaperCode } from '../../workshop/wallpapers'
import './WallpaperPicker.css'

type WallpaperPickerProps = {
  selectedCode: WallpaperCode
  disabled: boolean
  onSelect: (code: WallpaperCode) => void
}

function WallpaperPicker({ selectedCode, disabled, onSelect }: WallpaperPickerProps) {
  return (
    <div className="wallpaper-picker" role="group" aria-label="Papier peint">
      <span>Papier peint</span>
      {WALLPAPER_CODES.map((code) => (
        <button
          key={code}
          type="button"
          aria-label={WALLPAPERS[code].name}
          aria-pressed={code === selectedCode}
          disabled={disabled}
          onClick={() => onSelect(code)}
          style={{ backgroundColor: WALLPAPERS[code].color }}
        />
      ))}
    </div>
  )
}

export default WallpaperPicker