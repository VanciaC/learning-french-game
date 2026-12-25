import { useMemo, type CSSProperties, type ReactNode } from 'react'
import type { Hero } from '../types/Hero'
import { drawPortrait, drawSprite } from './drawHero'
import { HeroContext } from './HeroContext'

/**
 * Le personnage du compte, pour toutes les pages. Les décors le dessinent en CSS :
 * la variable --hero-sprite leur donne son image, sans qu'ils aient à le connaître.
 */
export function HeroProvider({ hero, children }: { hero: Hero; children: ReactNode }) {
  const value = useMemo(() => ({ hero, portrait: drawPortrait(hero.look) }), [hero])
  const sprite = useMemo(() => drawSprite(hero.look), [hero])

  return (
    <HeroContext value={value}>
      <div style={{ display: 'contents', '--hero-sprite': `url(${sprite})` } as CSSProperties}>{children}</div>
    </HeroContext>
  )
}
