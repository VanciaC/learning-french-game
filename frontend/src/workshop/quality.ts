export type QualityLevel = {
  /** La note minimale pour ce niveau. */
  min: number
  code: 'masterpiece' | 'great' | 'good' | 'wearable' | 'wonky' | 'botched' | 'disaster'
  title: string
  comment: string
  /** Ce que dit la cliente en l'achetant. */
  clientLine: string
}

/** Du meilleur au moins bon : getQualityLevel prend le premier niveau atteint. */
const LEVELS: QualityLevel[] = [
  { min: 90, code: 'masterpiece', title: 'Chef-d’œuvre', comment: 'Du travail de grande couturière, tout le village va en parler !', clientLine: 'Je le porterai au mariage de ma sœur !' },
  { min: 80, code: 'great', title: 'Superbe', comment: 'Très belle pièce, presque parfaite.', clientLine: 'C’est exactement ce que je cherchais !' },
  { min: 65, code: 'good', title: 'Joli travail', comment: 'Bien cousu, il fera plaisir à quelqu’un.', clientLine: 'Il est très joli, merci.' },
  { min: 50, code: 'wearable', title: 'Portable', comment: 'Il a quelques défauts, mais il tient.', clientLine: 'Ça fera l’affaire.' },
  { min: 35, code: 'wonky', title: 'Bancal', comment: 'Il penche un peu, mais de loin ça passe.', clientLine: 'Vous me faites un prix, j’espère ?' },
  { min: 20, code: 'botched', title: 'Raté', comment: 'Celui-là a vécu… Le prochain sera mieux !', clientLine: 'Bon… ce sera pour le jardin.' },
  { min: 0, code: 'disaster', title: 'Catastrophe', comment: 'Même les mouches hésitent. On garde ça entre nous ?', clientLine: 'Mon chien va adorer.' },
]

export function getQualityLevel(quality: number): QualityLevel {
  return LEVELS.find(({ min }) => quality >= min) ?? LEVELS[LEVELS.length - 1]
}
