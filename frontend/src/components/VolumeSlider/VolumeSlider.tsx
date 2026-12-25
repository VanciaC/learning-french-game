import './VolumeSlider.css'

type VolumeSliderProps = {
  /** De 0 à 1. */
  volume: number
  onChange: (volume: number) => void
}

const STEP = 0.1

/** Le volume de la voix, qu'on règle pendant l'écoute. */
function VolumeSlider({ volume, onChange }: VolumeSliderProps) {
  /** Arrondi : sans lui, 0,1 + 0,2 donne 0,30000000000000004. */
  function move(step: number) {
    onChange(Math.min(1, Math.max(0, Math.round((volume + step) * 10) / 10)))
  }

  return (
    <div className="volume-slider" role="group" aria-label="Volume de l’émission">
      <span aria-hidden="true">Volume</span>
      <button type="button" aria-label="Baisser le son" disabled={volume === 0} onClick={() => move(-STEP)}>−</button>
      <input
        type="range"
        aria-label="Volume"
        aria-valuetext={`${Math.round(volume * 100)} %`}
        min={0}
        max={1}
        step={STEP}
        value={volume}
        onChange={({ target }) => onChange(Number(target.value))}
      />
      <button type="button" aria-label="Monter le son" disabled={volume === 1} onClick={() => move(STEP)}>+</button>
      <output>{Math.round(volume * 100)} %</output>
    </div>
  )
}

export default VolumeSlider
