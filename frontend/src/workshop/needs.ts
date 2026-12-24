import { getColor, type ColorCode } from '../shop/colors'
import type { Material } from '../types/Material'
import type { Garment, Pattern } from '../types/Sewing'

export type Supplies = {
  fabric: Material
  thread: Material
  buttons: Material
}

export type Need = {
  material: Material
  label: string
  owned: number
  needed: number
}

export function countSpools(pattern: Pattern, fabric: Material): number {
  return pattern.spools + fabric.extraSpools
}

export function hasButtons(pattern: Pattern): boolean {
  return pattern.buttons > 0
}

export function getNeeds(garment: Garment, pattern: Pattern, supplies: Supplies): Need[] {
  const { fabric, thread, buttons } = supplies
  const fabricColors = garment.accentColor ? [garment.color, garment.accentColor] : [garment.color]

  const needs = [
    ...fabricColors.map((code) => createNeed(fabric, code, 1)),
    createNeed(thread, garment.threadColor, countSpools(pattern, fabric)),
  ]

  return hasButtons(pattern) && garment.buttonColor
    ? [...needs, createNeed(buttons, garment.buttonColor, pattern.buttons)]
    : needs
}

function createNeed(material: Material, color: ColorCode, needed: number): Need {
  return {
    material,
    label: `${material.name} ${getColor(color).name.toLowerCase()}`,
    owned: material.stock[color] ?? 0,
    needed,
  }
}

export function getObstacle(garment: Garment, pattern: Pattern, needs: Need[]): string | null {
  if (pattern.lockedBy) return `Il faut : ${pattern.lockedBy}`
  if (garment.color === garment.accentColor) return 'Choisis deux couleurs différentes'
  if (needs.some(({ owned, needed }) => owned < needed)) return 'Il te manque des matières'

  return null
}
