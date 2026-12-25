import type { CSSProperties } from 'react'
import type { Creation } from '../../types/Sewing'
import { getFlaws } from '../../workshop/flaws'
import GarmentIcon from '../GarmentIcon/GarmentIcon'
import './GarmentPreview.css'

/** Un vêtement là où il en est : son patron à la craie, et la couleur qui monte à chaque étape finie. */
function GarmentPreview({ creation }: { creation: Creation }) {
  const { steps, scores, currentStep } = creation
  if (currentStep === null) return <GarmentIcon garment={creation} flaws={getFlaws(creation)} />

  return (
    <span className="garment-preview" style={{ '--done': scores.length / steps.length } as CSSProperties}>
      <span className="garment-chalk"><GarmentIcon garment={creation} /></span>
      <span className="garment-done"><GarmentIcon garment={creation} flaws={getFlaws(creation)} /></span>
    </span>
  )
}

export default GarmentPreview
