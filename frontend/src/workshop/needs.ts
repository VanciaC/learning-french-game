import { getColor } from '../shop/colors'
import type { Material } from '../types/Material'
import type { Garment, Pattern } from '../types/Sewing'

export type Need = {
  label: string
  owned: number
  needed: number
}

export function countSpools(pattern: Pattern, fabric: Material): number {
  return pattern.spools + fabric.extraSpools
}

export function getNeeds(garment: Garment, pattern: Pattern, fabric: Material, thread: Material): Need[] {
  const fabricColors = garment.accentColor ? [garment.color, garment.accentColor] : [garment.color]

  return [
    ...fabricColors.map((code) => ({
      label: `${fabric.name} ${getColor(code).name.toLowerCase()}`,
      owned: fabric.stock[code] ?? 0,
      needed: 1,
    })),
    {
      label: `${thread.name} ${getColor(garment.threadColor).name.toLowerCase()}`,
      owned: thread.stock[garment.threadColor] ?? 0,
      needed: countSpools(pattern, fabric),
    },
  ]
}

export function getObstacle(garment: Garment, pattern: Pattern, needs: Need[]): string | null {
  if (pattern.lockedBy) return `Il faut : ${pattern.lockedBy}`
  if (garment.color === garment.accentColor) return 'Choisis deux couleurs différentes'
  if (needs.some(({ owned, needed }) => owned < needed)) return 'Il te manque des matières'

  return null
}
