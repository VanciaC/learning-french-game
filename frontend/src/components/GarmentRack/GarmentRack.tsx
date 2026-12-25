import type { CSSProperties } from 'react'
import type { Creation } from '../../types/Sewing'
import { getQualityLevel } from '../../workshop/quality'
import { getSpot, getStorage, ROWS, type HolderCode } from '../../workshop/storage'
import GarmentPreview from '../GarmentPreview/GarmentPreview'
import QualityEffect from '../QualityEffect/QualityEffect'
import './GarmentRack.css'

type GarmentRackProps = {
  creations: Creation[]
  /** Le nombre de vêtements qu'on peut garder en cours : un tapis de coupe chacun. */
  capacity: number
  selectedId: number | null
  onSelect: (id: number) => void
}

type RowProps = Pick<GarmentRackProps, 'creations' | 'selectedId' | 'onSelect'> & {
  holder: HolderCode
  places: number
}

function describe({ name, steps, scores, quality }: Creation): string {
  if (quality !== null) return `${name}, ${getQualityLevel(quality).title.toLowerCase()}`

  return `${name}, ${scores.length} étape${scores.length > 1 ? 's' : ''} sur ${steps.length}`
}

function Row({ creations, selectedId, onSelect, holder, places }: RowProps) {
  const count = Math.max(places, creations.length)

  return Array.from({ length: count }, (_, index) => {
    const creation = creations[index]
    if (!creation) return <span key={`empty-${index}`} className={`rack-spot rack-${holder}`} style={getSpot(holder, index, count)} />

    // Sur l'établi, le patron est posé à plat : il remplit son tapis.
    const anchor = holder === 'mat' ? 0 : getStorage(creation.pattern).anchor

    return (
      <button
        key={creation.id}
        type="button"
        className={`rack-spot rack-garment rack-${holder}`}
        style={{ ...getSpot(holder, index, count, anchor), '--anchor': anchor } as CSSProperties}
        aria-label={describe(creation)}
        aria-pressed={creation.id === selectedId}
        title={describe(creation)}
        onClick={() => onSelect(creation.id)}
      >
        {creation.quality !== null && <QualityEffect level={getQualityLevel(creation.quality)} />}
        <GarmentPreview creation={creation} />
      </button>
    )
  })
}

/** La penderie : chaque vêtement fini a son rangement, et ceux qui sont commencés attendent sur l'établi. */
function GarmentRack({ creations, capacity, selectedId, onSelect }: GarmentRackProps) {
  const finished = creations.filter(({ currentStep }) => currentStep === null)
  const started = creations.filter(({ currentStep }) => currentStep !== null)
  const listFor = (holder: HolderCode) => finished.filter(({ pattern }) => getStorage(pattern).holder === holder)

  return (
    <div className="garment-rack">
      {(['hanger', 'peg', 'shelf'] as const).map((holder) => (
        <Row key={holder} holder={holder} places={ROWS[holder].minimum} creations={listFor(holder)} selectedId={selectedId} onSelect={onSelect} />
      ))}
      <Row holder="mat" places={capacity} creations={started} selectedId={selectedId} onSelect={onSelect} />
    </div>
  )
}

export default GarmentRack
