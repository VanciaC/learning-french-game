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
  { id: 'shop', name: 'La mercerie', text: 'Coucou {name} ! Du tissu, du fil, des outils… il ne manque que toi ! Tes sous gagnés en français sont les bienvenus.', path: '/mercerie', door: { x: 204, y: HIGH_STREET }, area: { x: 136, y: 80, width: 84, height: 73 } },
  { id: 'bridge', name: 'Pont des connecteurs', text: 'Salut {name} ! La rivière a cassé mon pont, et j’ai besoin de toi pour le remonter. Trouve les bons connecteurs, et les idées tiendront ensemble.', path: '/pont', door: { x: 249, y: HIGH_STREET }, area: { x: 223, y: 150, width: 52, height: 40 } },
  { id: 'library', name: 'La bibliothèque', text: 'Coucou {name}… Virgule a dormi sur mes fiches. J’ai besoin de toi pour lire ces textes d’idées et retrouver ce qu’ils disent vraiment, même à demi-mot.', path: '/bibliotheque', door: { x: 342, y: HIGH_STREET }, area: { x: 300, y: 78, width: 84, height: 75 } },
  { id: 'radio', name: 'Radio du village', text: '{name}, j’ai besoin de ton oreille ! Mes bandes sont toutes mélangées. Écoute les gens parler, et dis-moi ce qu’ils pensent, même quand ils ne le disent pas.', path: '/radio', door: { x: 448, y: HIGH_STREET }, area: { x: 404, y: 86, width: 62, height: 67 } },
  { id: 'academy', name: 'L’académie', text: 'Bonjour, {name}. Je vous attendais. Un DALF blanc, les quatre épreuves, une note à la fin, comme le jour J. Vous vous sentez {prête|prêt} ?', path: '/academie', door: { x: 542, y: HIGH_STREET }, area: { x: 492, y: 34, width: 100, height: 119 } },
  { id: 'mill', name: 'Moulin à idées', text: 'Ohé, {name} ! On m’apporte des idées pleines de cailloux. Viens m’aider à en faire un essai qui tient debout : une question, un plan, des arguments et une vraie conclusion.', path: '/moulin', door: { x: 655, y: HIGH_STREET }, area: { x: 625, y: 66, width: 60, height: 87 } },
  { id: 'field', name: 'Champ des révisions', text: 'Te revoilà, {name} ! Tes erreurs ont germé dans mon champ. Viens les reprendre une par une : ce que tu as compris ne repousse plus.', path: '/champ', door: { x: 60, y: LOW_STREET }, area: { x: 12, y: 206, width: 96, height: 58 } },
  { id: 'market', name: 'Marché aux mots', text: 'Coucou {name} ! Le vent a mélangé mes ardoises. J’ai besoin de toi pour servir le mot juste : celui du DALF, et celui qu’on dit entre amis.', path: '/marche', door: { x: 178, y: LOW_STREET }, area: { x: 136, y: 206, width: 95, height: 61 } },
  { id: 'cafe', name: 'Café des expressions', text: 'Eh, {name} ! La salle est pleine, et mes habitués ne parlent qu’en expressions. Tu viens prendre leurs commandes ? Il faut deviner ce qu’ils veulent dire.', path: '/cafe', door: { x: 324, y: LOW_STREET }, area: { x: 306, y: 196, width: 76, height: 69 } },
  { id: 'gazette', name: 'La gazette', text: '{name}, vite, on boucle ce soir ! Mes reporters ne sont jamais d’accord. Aide-moi à croiser leurs documents pour en faire une synthèse, sans donner ton avis.', path: '/gazette', door: { x: 456, y: LOW_STREET }, area: { x: 412, y: 196, width: 88, height: 69 } },
  { id: 'stage', name: 'L’estrade', text: 'Psst, {name} ! Le public s’installe, et j’ai besoin de toi sur scène. Choisis les bonnes formules pour tenir un exposé et répondre aux questions du jury.', path: '/estrade', door: { x: 590, y: LOW_STREET }, area: { x: 548, y: 191, width: 84, height: 76 } },
]

/** Ce que dit Lucette avant que la nuit tombe. */
export const LAST_CALL = '{name}, je tire bientôt les volets ! Pour les outils et la déco, c’est maintenant ou demain matin. Cette nuit, je n’ouvre que pour des tissus, du fil ou des boutons, 20 % plus cher.'

/** Ce que dit Lucette, la nuit, derrière ses volets tirés. */
export const SHOP_ASLEEP = 'Hein… {name}, à cette heure-ci ? Sonne, et je descends. Mais seulement pour des tissus, du fil ou des boutons !'

/** Ce que dit Lucette quand on l'a réveillée. */
export const SHOP_NIGHT = 'Me voilà, {name}… en robe de chambre ! La nuit, c’est 20 % plus cher. Les outils et la déco attendront le lever du jour, à 4 h.'

export function getPlace(id: PlaceId): Place {
  return PLACES.find((place) => place.id === id)!
}
