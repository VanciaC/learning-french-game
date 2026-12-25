import { createContext, useContext } from 'react'
import type { Hero } from '../types/Hero'
import { FIRST_LOOKS } from './looks'

export type HeroContextValue = {
  hero: Hero
  portrait: string
}

/** Sans HeroProvider, un personnage par défaut : c'est le cas dans les tests des composants. */
const SOMEONE: HeroContextValue = {
  hero: { name: 'Camille', gender: 'woman', look: FIRST_LOOKS.woman },
  portrait: 'data:,',
}

export const HeroContext = createContext<HeroContextValue>(SOMEONE)

export function useHero(): HeroContextValue {
  return useContext(HeroContext)
}
