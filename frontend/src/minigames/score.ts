/** Après une grosse erreur, l'étape ne peut plus dépasser cette note. */
export const MAX_WITH_BIG_MISTAKE = 49
/** Des petites erreurs enlèvent des points, mais ne font jamais tomber plus bas. */
export const MIN_WITHOUT_BIG_MISTAKE = 50

/** La part du travail qu'il faut rater pour que ce soit une grosse erreur : presque un tiers. */
const BOTCHED_SHARE = 0.3

/** Transforme une réussite de 0 à 1 en note sur 100. */
export function getScore(success: number, hasBigMistake: boolean): number {
  const score = Math.round(success * 100)

  return hasBigMistake ? Math.min(MAX_WITH_BIG_MISTAKE, score) : Math.max(MIN_WITHOUT_BIG_MISTAKE, score)
}

/** Dit si trop de travail est raté. Une seule faute n'y suffit pas. */
export function isBotched(missed: number, total: number): boolean {
  return missed / total >= BOTCHED_SHARE
}

/** Compte les gestes ratés (notés 0) et ceux qu'on n'a pas eu le temps de faire. */
export function countMissed(qualities: number[], total: number): number {
  return total - qualities.filter((quality) => quality > 0).length
}
