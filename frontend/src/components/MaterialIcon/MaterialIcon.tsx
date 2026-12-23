import type { Color } from '../../shop/colors'
import type { MaterialType } from '../../types/Material'
import './MaterialIcon.css'

type MaterialIconProps = {
  code: string
  type: MaterialType
  color: Color
}

function MaterialIcon({ code, type, color }: MaterialIconProps) {
  return (
    <span className={`material-icon material-icon-${type} material-icon-${code}`} aria-hidden="true">
      <span className="material-icon-color" style={{ backgroundColor: color.hex }} />
    </span>
  )
}

export default MaterialIcon