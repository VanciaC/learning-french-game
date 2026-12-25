import type { Hero } from './Hero'

export type User = {
  id: number
  email: string
  coins: number
  /** null tant que Lucette n'a pas fait connaissance. */
  hero: Hero | null
}
