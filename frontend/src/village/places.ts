export type Point = { x: number; y: number }

export type PlaceId =
  | 'workshop' | 'shop'
  | 'bridge' | 'library' | 'radio' | 'academy' | 'mill'
  | 'field' | 'market' | 'cafe' | 'gazette' | 'stage'

export type Place = {
  id: PlaceId
  name: string
  text: string
  door: Point
  area: { x: number; y: number; width: number; height: number }
  path?: string
}

export const MAP = { width: 720, height: 405 }
export const HIGH_STREET = 178
export const LOW_STREET = 292

export const PLACES: Place[] = [
  { id: 'workshop', name: 'Mon atelier', text: 'Me voilà chez moi ! Ici, je pose mes outils, je couds, et je décore la pièce.', path: '/atelier', door: { x: 70, y: HIGH_STREET }, area: { x: 24, y: 80, width: 94, height: 73 } },
  { id: 'shop', name: 'La mercerie', text: 'Entre, {name} ! Des outils, du tissu, du fil… Tes sous sont les bienvenus.', path: '/mercerie', door: { x: 204, y: HIGH_STREET }, area: { x: 136, y: 80, width: 84, height: 73 } },
  { id: 'bridge', name: 'Pont des connecteurs', text: 'Ici, on relie les idées avec le bon connecteur.', path: '/pont', door: { x: 249, y: HIGH_STREET }, area: { x: 223, y: 150, width: 52, height: 40 } },
  { id: 'library', name: 'La bibliothèque', text: 'Ici, on lit des textes d’idées.', path: '/bibliotheque', door: { x: 342, y: HIGH_STREET }, area: { x: 300, y: 78, width: 84, height: 75 } },
  { id: 'radio', name: 'Radio du village', text: 'Ici, on écoute des émissions et on note l’essentiel.', path: '/radio', door: { x: 448, y: HIGH_STREET }, area: { x: 404, y: 86, width: 62, height: 67 } },
  { id: 'academy', name: 'L’académie', text: 'Ici, on passe des examens blancs.', path: '/academie', door: { x: 542, y: HIGH_STREET }, area: { x: 492, y: 34, width: 100, height: 119 } },
  { id: 'mill', name: 'Moulin à idées', text: 'Ici, on fait tourner ses arguments pour écrire un essai.', path: '/moulin', door: { x: 655, y: HIGH_STREET }, area: { x: 625, y: 66, width: 60, height: 87 } },
  { id: 'field', name: 'Champ des révisions', text: 'Ce que tu as raté repousse ici.', path: '/champ', door: { x: 60, y: LOW_STREET }, area: { x: 12, y: 206, width: 96, height: 58 } },
  { id: 'market', name: 'Marché aux mots', text: 'Ici, on remplit son panier de vocabulaire.', path: '/marche', door: { x: 178, y: LOW_STREET }, area: { x: 136, y: 206, width: 95, height: 61 } },
  { id: 'cafe', name: 'Café des expressions', text: 'Ici, on écoute parler les habitués.', path: '/cafe', door: { x: 324, y: LOW_STREET }, area: { x: 306, y: 196, width: 76, height: 69 } },
  { id: 'gazette', name: 'La gazette', text: 'Ici, la rédaction écrit des synthèses.', path: '/gazette', door: { x: 456, y: LOW_STREET }, area: { x: 412, y: 196, width: 88, height: 69 } },
  { id: 'stage', name: 'L’estrade', text: 'Ici, on prépare ses exposés.', path: '/estrade', door: { x: 590, y: LOW_STREET }, area: { x: 548, y: 191, width: 84, height: 76 } },
]

export function getPlace(id: PlaceId): Place {
  return PLACES.find((place) => place.id === id)!
}
