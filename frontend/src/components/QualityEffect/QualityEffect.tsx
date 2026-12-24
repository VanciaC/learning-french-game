import type { QualityLevel } from '../../workshop/quality'
import './QualityEffect.css'

/** Le nombre d'étoiles, de mouches ou de fumées autour du vêtement. */
const PIECES: Record<QualityLevel['code'], number> = {
  masterpiece: 9,
  great: 5,
  good: 2,
  wearable: 0,
  wonky: 1,
  botched: 3,
  disaster: 8,
}

type QualityEffectProps = {
  level: QualityLevel
}

function QualityEffect({ level }: QualityEffectProps) {
  return (
    <span className={`quality-effect quality-${level.code}`} aria-hidden="true">
      {Array.from({ length: PIECES[level.code] }, (_, index) => (
        <span key={index} className="quality-piece" />
      ))}
    </span>
  )
}

export default QualityEffect
