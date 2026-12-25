import { useMemo } from 'react'
import { drawSprite } from '../../hero/drawHero'
import { HAIR_COLORS, HAIRCUTS, OUTFITS, SCARVES, SKINS } from '../../hero/looks'
import type { Gender, Look } from '../../types/Hero'
import HeroPortrait from '../HeroPortrait/HeroPortrait'
import OptionPicker from '../OptionPicker/OptionPicker'
import './HeroEditor.css'

const GLASSES = [
  { worn: false, name: 'Sans' },
  { worn: true, name: 'Avec' },
]

type HeroEditorProps = {
  gender: Gender
  look: Look
  onChange: (look: Look) => void
}

/** Le miroir : on voit chaque essai en grand et en petit. Il sert à l'arrivée au village et dans les réglages. */
function HeroEditor({ gender, look, onChange }: HeroEditorProps) {
  const sprite = useMemo(() => drawSprite(look), [look])
  const change = (part: Partial<Look>) => onChange({ ...look, ...part })

  return (
    <div className="hero-editor">
      <div className="hero-mirror">
        <div className="hero-frame"><HeroPortrait look={look} /></div>
        <div className="hero-stroll">
          <span style={{ backgroundImage: `url(${sprite})` }} />
        </div>
      </div>

      <div className="hero-options">
        <section>
          <h3>Ma coiffure</h3>
          <div className="hero-haircuts">
            {HAIRCUTS.filter((haircut) => haircut.gender === gender).map(({ code, name }) => (
              <button key={code} type="button" aria-pressed={code === look.haircut} onClick={() => change({ haircut: code })}>
                <HeroPortrait look={{ ...look, haircut: code }} />
                {name}
              </button>
            ))}
          </div>
        </section>

        <OptionPicker title="Mes cheveux" options={HAIR_COLORS} selectedCode={look.hairColor} onSelect={(hairColor) => change({ hairColor })} />
        <OptionPicker title="Ma peau" options={SKINS} selectedCode={look.skin} onSelect={(skin) => change({ skin })} />
        <OptionPicker title="Mon vêtement" options={OUTFITS} selectedCode={look.outfit} onSelect={(outfit) => change({ outfit })} />
        <OptionPicker title="Mon écharpe" options={SCARVES} selectedCode={look.scarf} onSelect={(scarf) => change({ scarf })}>
          <button type="button" className="option-text" aria-pressed={look.scarf === null} onClick={() => change({ scarf: null })}>
            Sans
          </button>
        </OptionPicker>
        <section className="option-picker">
          <h3>Mes lunettes</h3>
          <div className="option-dots">
            {GLASSES.map(({ worn, name }) => (
              <button
                key={name}
                type="button"
                className="option-text"
                aria-label={`Mes lunettes : ${name}`}
                aria-pressed={look.glasses === worn}
                onClick={() => change({ glasses: worn })}
              >
                {name}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default HeroEditor
