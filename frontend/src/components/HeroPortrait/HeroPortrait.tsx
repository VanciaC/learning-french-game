import { useMemo } from 'react'
import { drawPortrait } from '../../hero/drawHero'
import type { Look } from '../../types/Hero'
import './HeroPortrait.css'

function HeroPortrait({ look }: { look: Look }) {
  const image = useMemo(() => drawPortrait(look), [look])

  return <img className="hero-portrait" src={image} alt="" width={64} height={64} />
}

export default HeroPortrait
