import { WALLPAPERS, type WallpaperCode } from '../../workshop/wallpapers'
import './WallpaperPicker.css'

type WallpaperPickerProps = {
  codes: WallpaperCode[]
  selectedCode: WallpaperCode
  disabled: boolean
  onSelect: (code: WallpaperCode) => void
}

function WallpaperPicker({ codes, selectedCode, disabled, onSelect }: WallpaperPickerProps) {
  return (
    <div className="wallpaper-picker" role="group" aria-label="Papier peint">
      <span>Papier peint</span>
      {codes.map((code) => (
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