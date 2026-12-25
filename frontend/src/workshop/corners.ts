import decor from '../assets/workshop/tab-decor.png'
import garments from '../assets/workshop/tab-garments.png'
import progress from '../assets/workshop/tab-progress.png'
import sewing from '../assets/workshop/tab-sewing.png'
import storage from '../assets/workshop/tab-storage.png'
import tool from '../assets/workshop/tab-tool.png'

export type Corner = 'decor' | 'tool' | 'sewing' | 'garments' | 'storage' | 'progress'

export const CORNERS: { id: Corner; name: string; image: string }[] = [
  { id: 'decor', name: 'Déco', image: decor },
  { id: 'tool', name: 'Matériel', image: tool },
  { id: 'sewing', name: 'Couture', image: sewing },
  { id: 'garments', name: 'Vêtements', image: garments },
  { id: 'storage', name: 'Réserve', image: storage },
  { id: 'progress', name: 'Carnet', image: progress },
]

/** Les coins qu'on peut ouvrir par un lien, avec « ?coin= ». */
const LINKED_CORNERS: Record<string, Corner> = { couture: 'sewing', vetements: 'garments', carnet: 'progress' }

export const GARMENTS_PATH = '/atelier?coin=vetements'

export function getLinkedCorner(code: string | null): Corner {
  return LINKED_CORNERS[code ?? ''] ?? 'decor'
}
