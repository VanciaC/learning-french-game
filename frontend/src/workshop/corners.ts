import decor from '../assets/workshop/tab-decor.png'
import sewing from '../assets/workshop/tab-sewing.png'
import storage from '../assets/workshop/tab-storage.png'
import tool from '../assets/workshop/tab-tool.png'

export type Corner = 'decor' | 'tool' | 'sewing' | 'storage'

export const CORNERS: { id: Corner; name: string; image: string }[] = [
  { id: 'decor', name: 'Déco', image: decor },
  { id: 'tool', name: 'Matériel', image: tool },
  { id: 'sewing', name: 'Couture', image: sewing },
  { id: 'storage', name: 'Réserve', image: storage },
]
