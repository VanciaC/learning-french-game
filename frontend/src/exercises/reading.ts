import type { PlaceId } from '../village/places'

const NAMES: Partial<Record<PlaceId, string>> = {
  radio: 'L’émission',
  gazette: 'Le dossier',
  mill: 'L’essai',
}

/** Le nom de l'onglet qui montre le document, selon ce qu'on y trouve. */
export function getDocumentName(place: PlaceId): string {
  return NAMES[place] ?? 'Le texte'
}
