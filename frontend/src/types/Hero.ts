import type { HaircutCode, HairColorCode, OutfitCode, ScarfCode, SkinCode } from '../hero/looks'

export type Gender = 'woman' | 'man'

export type Look = {
  haircut: HaircutCode
  hairColor: HairColorCode
  skin: SkinCode
  outfit: OutfitCode
  scarf: ScarfCode | null
  glasses: boolean
}

export type Hero = {
  name: string
  gender: Gender
  look: Look
}
