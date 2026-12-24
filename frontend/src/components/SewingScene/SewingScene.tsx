import type { Garment } from '../../types/Sewing'
import GarmentIcon from '../GarmentIcon/GarmentIcon'
import './SewingScene.css'

type SewingSceneProps = {
  garment: Garment
}

function SewingScene({ garment }: SewingSceneProps) {
  return (
    <div className="sewing-scene">
      <GarmentIcon garment={garment} />
    </div>
  )
}

export default SewingScene
