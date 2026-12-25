import { useState, type SubmitEvent } from 'react'
import { createHero } from '../../api/hero'
import mapImage from '../../assets/village/map.png'
import HeroEditor from '../../components/HeroEditor/HeroEditor'
import HeroPortrait from '../../components/HeroPortrait/HeroPortrait'
import Speech from '../../components/Speech/Speech'
import { FIRST_LOOKS } from '../../hero/looks'
import { NAME_RULES } from '../../hero/name'
import { personalize } from '../../hero/personalize'
import { useMusic } from '../../sound/SoundContext'
import { GUIDE } from '../../tutorial/guide'
import { ASK_LOOK, ASK_NAME, FAREWELL, WELCOME_LINES } from '../../tutorial/welcome'
import type { Gender, Hero, Look } from '../../types/Hero'
import './WelcomePage.css'

const GENDERS: { id: Gender; name: string }[] = [
  { id: 'woman', name: 'Une femme' },
  { id: 'man', name: 'Un homme' },
]

/** L'arrivée au village : Lucette se présente, demande un prénom, puis on se dessine. */
function WelcomePage({ onArrive }: { onArrive: (hero: Hero) => void }) {
  useMusic('village')
  const [line, setLine] = useState(0)
  const [name, setName] = useState('')
  const [isNamed, setIsNamed] = useState(false)
  const [gender, setGender] = useState<Gender | null>(null)
  const [look, setLook] = useState<Look>(FIRST_LOOKS.woman)
  const [hero, setHero] = useState<Hero | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function giveName(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setName(name.trim())
    setIsNamed(name.trim() !== '')
  }

  function chooseGender(id: Gender) {
    setGender(id)
    setLook(FIRST_LOOKS[id])
  }

  async function save() {
    if (!gender) return
    setError(null)
    setBusy(true)

    try {
      setHero(await createHero({ name, gender, look }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setBusy(false)
    }
  }

  function renderStep() {
    if (hero) {
      return (
        <>
          <Speech {...GUIDE} text={personalize(FAREWELL, hero)} />
          <button type="button" className="main-button" onClick={() => onArrive(hero)}>Entrer au village</button>
        </>
      )
    }

    if (isNamed) {
      return (
        <>
          <Speech {...GUIDE} text={personalize(ASK_LOOK, { name, gender: 'woman' })} />
          <section className="welcome-genders">
            {GENDERS.map(({ id, name: label }) => (
              <button key={id} type="button" aria-pressed={id === gender} onClick={() => chooseGender(id)}>
                <HeroPortrait look={id === gender ? look : FIRST_LOOKS[id]} />
                {label}
              </button>
            ))}
            <p>Ce choix-là est définitif. Tout le reste se change quand tu veux, dans les réglages.</p>
          </section>
          {gender && <HeroEditor gender={gender} look={look} onChange={setLook} />}
          {error && <p role="alert">{error}</p>}
          <div className="welcome-actions">
            <button type="button" className="welcome-back" onClick={() => setIsNamed(false)}>Changer de prénom</button>
            <button type="button" className="main-button" disabled={!gender || busy} onClick={save}>C’est bien moi&nbsp;!</button>
          </div>
        </>
      )
    }

    const current = WELCOME_LINES[line]
    if (current) {
      return (
        <>
          <Speech {...GUIDE} text={current.text} />
          <button type="button" className="main-button" onClick={() => setLine(line + 1)}>{current.reply}</button>
        </>
      )
    }

    return (
      <>
        <Speech {...GUIDE} text={ASK_NAME} />
        <form onSubmit={giveName}>
          <label>
            Je m’appelle…
            <input {...NAME_RULES} autoFocus value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <button type="submit">C’est mon prénom</button>
        </form>
      </>
    )
  }

  return (
    <div className="welcome">
      <img className="welcome-map" src={mapImage} alt="" />
      <section className="welcome-box">{renderStep()}</section>
    </div>
  )
}

export default WelcomePage
