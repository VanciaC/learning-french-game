import type { Garment } from '../../types/Sewing'
import type { Flaw } from '../../workshop/flaws'
import GarmentIcon from '../GarmentIcon/GarmentIcon'
import './SewingScene.css'

type SewingSceneProps = {
  garment: Garment
  flaws?: Flaw[]
}

function SewingScene({ garment, flaws }: SewingSceneProps) {
  return (
    <div className="sewing-scene">
      <GarmentIcon garment={garment} flaws={flaws} />
    </div>
  )
}

export default SewingScene
