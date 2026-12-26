/** Un mot du texte, avec ses formes de base : « broie » donne « broyer ». */
export type TextWord = { text: string; lemmas: string[] }

/** Dans une expression, ces mots changent avec la personne : « son vin » vaut « mon vin ». */
const FAMILIES = [
  ['le', 'la', 'les', 'l'],
  ['de', 'du', 'des', 'd'],
  ['un', 'une'],
  ['son', 'sa', 'ses', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'notre', 'nos', 'votre', 'vos', 'leur', 'leurs'],
]

/** Ces mots changent de place ou de forme : « se faire », « il s'est fait », « je me fais ». */
const PRONOUNS = ['se', 's']
/** « Ne pas mâcher » devient « ne mâche pas ». Sans « ne », « pas » est un nom : « faire un pas ». */
const NEGATION = ['ne', 'n', 'pas']

/** On glisse parfois un mot au milieu : « pris une bonne fois en compte ». */
const MAX_GAP = 3

function isSame(expected: string, word: TextWord): boolean {
  return word.text === expected
    || word.lemmas.includes(expected)
    || FAMILIES.some((family) => family.includes(expected) && family.includes(word.text))
}

function followFrom(start: number, pattern: string[], words: TextWord[]): number[] | null {
  const positions: number[] = []
  let next = start
  for (const expected of pattern) {
    const last = positions.length === 0 ? start : next + MAX_GAP
    let position = next
    while (position <= last && position < words.length && !isSame(expected, words[position])) position++
    if (position > last || position >= words.length) return null
    positions.push(position)
    next = position + 1
  }

  return positions
}

/** Retrouve une expression dans un texte, même conjuguée, et rend la place de ses mots. */
export function matchExpression(expression: string[], words: TextWord[]): number[] | null {
  const isNegative = expression[0] === 'ne' || expression[0] === 'n'
  const fixed = expression.filter((word) => !PRONOUNS.includes(word) && !(isNegative && NEGATION.includes(word)))
  // « Être aux anges » se cache aussi dans « elle semble aux anges ».
  const patterns = fixed[0] === 'être' && fixed.length > 2 ? [fixed, fixed.slice(1)] : [fixed]

  for (const pattern of patterns) {
    // Un mot seul n'est pas une expression : « se vendre » n'apprend rien de plus que « vendre ».
    if (pattern.length < 2) continue
    for (let start = 0; start < words.length; start++) {
      const positions = followFrom(start, pattern, words)
      if (positions) return positions
    }
  }

  return null
}
