import type { CSSProperties } from 'react'
import type { Creation } from '../../types/Sewing'
import { getQualityLevel } from '../../workshop/quality'
import GarmentPreview from '../GarmentPreview/GarmentPreview'
import QualityEffect from '../QualityEffect/QualityEffect'
import './GarmentRack.css'

/** Les places dessinées dans wardrobe.png. */
const HANGERS = 4
const MATS = 5

type GarmentRackProps = {
  creations: Creation[]
  selectedId: number | null
  onSelect: (id: number) => void
}

type RowProps = GarmentRackProps & {
  place: 'hanger' | 'mat'
}

function describe({ name, steps, scores, quality }: Creation): string {
  if (quality !== null) return `${name}, ${getQualityLevel(quality).title.toLowerCase()}`

  return `${name}, ${scores.length} étape${scores.length > 1 ? 's' : ''} sur ${steps.length}`
}

function Row({ creations, selectedId, onSelect, place }: RowProps) {
  return creations.map((creation, index) => (
    <button
      key={creation.id}
      type="button"
      className={`rack-garment rack-${place}`}
      style={{ '--place': index } as CSSProperties}
      aria-label={describe(creation)}
      aria-pressed={creation.id === selectedId}
      title={describe(creation)}
      onClick={() => onSelect(creation.id)}
    >
      {creation.quality !== null && <QualityEffect level={getQualityLevel(creation.quality)} />}
      <GarmentPreview creation={creation} />
    </button>
  ))
}

/** La penderie : les vêtements finis sur la tringle, les commencés sur l'établi. */
function GarmentRack({ creations, selectedId, onSelect }: GarmentRackProps) {
  const finished = creations.filter(({ currentStep }) => currentStep === null)
  const started = creations.filter(({ currentStep }) => currentStep !== null)
  const hidden = finished.length - HANGERS

  return (
    <div className="garment-rack">
      <Row creations={finished.slice(0, HANGERS)} selectedId={selectedId} onSelect={onSelect} place="hanger" />
      <Row creations={started.slice(0, MATS)} selectedId={selectedId} onSelect={onSelect} place="mat" />
      {hidden > 0 && <span className="rack-more">+ {hidden}</span>}
    </div>
  )
}

export default GarmentRack
