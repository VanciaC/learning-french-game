import type { Garment } from '../../types/Sewing'
import type { Flaw } from '../../workshop/flaws'
import { getQualityLevel } from '../../workshop/quality'
import GarmentIcon from '../GarmentIcon/GarmentIcon'
import QualityEffect from '../QualityEffect/QualityEffect'
import './SewingScene.css'

type SewingSceneProps = {
  garment: Garment
  flaws?: Flaw[]
  /** null tant que le vêtement n'est pas fini : il n'y a alors pas d'effet. */
  quality?: number | null
}

function SewingScene({ garment, flaws, quality = null }: SewingSceneProps) {
  return (
    <div className="sewing-scene">
      {quality !== null && <QualityEffect level={getQualityLevel(quality)} />}
      <GarmentIcon garment={garment} flaws={flaws} />
    </div>
  )
}

export default SewingScene
