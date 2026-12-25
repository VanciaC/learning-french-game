import type { Gender, Look } from '../types/Hero'

/** Une couleur, sa version à l'ombre, et sa version à la lumière. */
type Shades = { code: string; name: string; base: string; dark: string; light: string }

export const HAIRCUTS = [
  { code: 'bun', name: 'Chignon', gender: 'woman' },
  { code: 'long', name: 'Longs', gender: 'woman' },
  { code: 'bob', name: 'Carré', gender: 'woman' },
  { code: 'braids', name: 'Tresses', gender: 'woman' },
  { code: 'curls', name: 'Bouclés', gender: 'woman' },
  { code: 'short', name: 'Courts', gender: 'man' },
  { code: 'mid-length', name: 'Mi-longs', gender: 'man' },
  { code: 'curly', name: 'Bouclés', gender: 'man' },
  { code: 'spiky', name: 'En pics', gender: 'man' },
  { code: 'tied', name: 'Attachés', gender: 'man' },
] as const

export const HAIR_COLORS = [
  { code: 'brown', name: 'Châtain', base: '#6e4532', light: '#96634a', dark: '#54332a' },
  { code: 'black', name: 'Noir', base: '#3f3540', light: '#5d5160', dark: '#2c242e' },
  { code: 'blond', name: 'Blond', base: '#d2a24e', light: '#efca7d', dark: '#a97b34' },
  { code: 'red', name: 'Roux', base: '#a9502b', light: '#cf7547', dark: '#823a1e' },
  { code: 'silver', name: 'Argent', base: '#a9a3ab', light: '#cfcad0', dark: '#857e88' },
] as const satisfies readonly Shades[]

export const SKINS = [
  { code: 'fair', name: 'Claire', base: '#f4cfa9', dark: '#dba883', blush: '#eda58f' },
  { code: 'golden', name: 'Dorée', base: '#dba878', dark: '#bd8655', blush: '#d98a68' },
  { code: 'brown', name: 'Brune', base: '#a8703f', dark: '#87552c', blush: '#b9643f' },
  { code: 'dark', name: 'Foncée', base: '#744a30', dark: '#583522', blush: '#94523a' },
] as const

export const OUTFITS = [
  { code: 'teal', name: 'Sarcelle', base: '#4f7f80', dark: '#386065' },
  { code: 'brick', name: 'Brique', base: '#b4503c', dark: '#8a3a2a' },
  { code: 'plum', name: 'Prune', base: '#7a5a86', dark: '#5c4267' },
  { code: 'forest', name: 'Forêt', base: '#5d7f45', dark: '#456231' },
  { code: 'night', name: 'Nuit', base: '#46558a', dark: '#333f6b' },
] as const

export const SCARVES = [
  { code: 'mustard', name: 'Moutarde', base: '#d9a441', dark: '#b27a2c', light: '#f0cf6a' },
  { code: 'cream', name: 'Crème', base: '#eddcb6', dark: '#c9ae7c', light: '#fffaf0' },
  { code: 'pink', name: 'Rose', base: '#d98a94', dark: '#b5636f', light: '#f0b5bb' },
  { code: 'red', name: 'Rouge', base: '#b4413c', dark: '#87302c', light: '#d56a5e' },
  { code: 'mint', name: 'Menthe', base: '#8fbfa0', dark: '#679a7b', light: '#bfe0c8' },
] as const satisfies readonly Shades[]

export type HaircutCode = (typeof HAIRCUTS)[number]['code']
export type HairColorCode = (typeof HAIR_COLORS)[number]['code']
export type SkinCode = (typeof SKINS)[number]['code']
export type OutfitCode = (typeof OUTFITS)[number]['code']
export type ScarfCode = (typeof SCARVES)[number]['code']

/** L'apparence de départ. On la retouche ensuite dans l'éditeur. */
export const FIRST_LOOKS: Record<Gender, Look> = {
  woman: { haircut: 'bun', hairColor: 'brown', skin: 'fair', outfit: 'teal', scarf: 'mustard', glasses: false },
  man: { haircut: 'short', hairColor: 'brown', skin: 'fair', outfit: 'teal', scarf: 'mustard', glasses: false },
}

/** Cherche une option par son code. */
export function findOption<T extends { code: string }>(options: readonly T[], code: T['code']): T {
  return options.find((option) => option.code === code)!
}
