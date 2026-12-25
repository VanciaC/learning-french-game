import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { updateHero } from '../../api/hero'
import { NAME_RULES } from '../../hero/name'
import type { Hero } from '../../types/Hero'
import HeroEditor from '../HeroEditor/HeroEditor'
import './HeroDialog.css'

type HeroDialogProps = {
  hero: Hero
  onSave: (hero: Hero) => void
  onClose: () => void
}

/** S'ouvre par-dessus la page, comme les réglages : on ne quitte ni sa série ni sa couture pour changer de coupe. */
function HeroDialog({ hero, onSave, onClose }: HeroDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState(hero.name)
  const [look, setLook] = useState(hero.look)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => dialogRef.current?.showModal(), [])

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setBusy(true)

    try {
      onSave(await updateHero({ ...hero, name, look }))
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialogRef} className="hero-dialog" aria-label="Mon personnage" onClose={onClose}>
      <form onSubmit={save}>
        <h2 className="ribbon">Mon personnage</h2>
        <label>
          Mon prénom
          <input {...NAME_RULES} value={name} onChange={(event) => setName(event.target.value)} />
        </label>

        <HeroEditor gender={hero.gender} look={look} onChange={setLook} />

        {error && <p role="alert">{error}</p>}
        <div className="hero-dialog-actions">
          <button type="button" className="hero-dialog-cancel" onClick={onClose}>Annuler</button>
          <button type="submit" disabled={busy}>Enregistrer</button>
        </div>
      </form>
    </dialog>
  )
}

export default HeroDialog
