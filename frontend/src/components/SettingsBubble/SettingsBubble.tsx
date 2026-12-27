import { useId } from 'react'
import gear from '../../assets/ui/gear.png'
import { useSound } from '../../sound/SoundContext'
import type { Volumes } from '../../sound/SoundBox'
import FullscreenButton from '../FullscreenButton/FullscreenButton'
import InstallButton from '../InstallButton/InstallButton'
import './SettingsBubble.css'

const SLIDERS: { id: keyof Volumes; name: string }[] = [
  { id: 'music', name: 'Musique' },
  { id: 'effects', name: 'Bruitages' },
]

type SettingsBubbleProps = {
  onSignOut: () => void
  /** Absent tant que le personnage n'existe pas. */
  onEditHero?: () => void
}

/** Les réglages s'ouvrent par-dessus la page : on ne quitte pas sa série pour baisser le son. */
function SettingsBubble({ onSignOut, onEditHero }: SettingsBubbleProps) {
  const id = useId()
  const { volumes, setVolumes, playEffect } = useSound()
  const isMuted = volumes.music === 0 && volumes.effects === 0

  return (
    <>
      <button type="button" className="settings-button" popoverTarget={id} aria-label="Réglages" title="Réglages">
        <img src={gear} alt="" width={26} height={26} />
      </button>

      <section id={id} popover="auto" className="settings-bubble" aria-label="Réglages">
        <h2 className="ribbon">Réglages</h2>

        {SLIDERS.map(({ id: channel, name }) => (
          <label key={channel}>
            <span>{name}</span>
            <output>{Math.round(volumes[channel] * 100)} %</output>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volumes[channel]}
              onChange={(event) => setVolumes({ ...volumes, [channel]: Number(event.target.value) })}
              // Un petit son au lâcher, pour juger du volume choisi.
              onPointerUp={() => channel === 'effects' && playEffect('right')}
            />
          </label>
        ))}

        <button type="button" disabled={isMuted} onClick={() => setVolumes({ ...volumes, music: 0, effects: 0 })}>
          {isMuted ? 'Le son est coupé' : 'Couper tout le son'}
        </button>
        {onEditHero && (
          <button type="button" className="settings-hero" popoverTarget={id} popoverTargetAction="hide" onClick={onEditHero}>
            Changer de look
          </button>
        )}
        <FullscreenButton />
        <InstallButton />
        <button type="button" className="settings-signout" onClick={onSignOut}>Déconnexion</button>
      </section>
    </>
  )
}

export default SettingsBubble
