const GAP = '___'
const MARK = '*'

type Sentence = {
  before: string
  /** L'expression dont on cherche le sens, s'il y en a une. */
  expression: string | null
  hasGap: boolean
  after: string
}

/** Un trou (« Il pleut, ___ je reste. »), une expression entre étoiles (« Il *rit jaune*. »), ou une simple question. */
export function parseSentence(sentence: string): Sentence {
  if (sentence.includes(GAP)) {
    const [before, after] = sentence.split(GAP)
    return { before, expression: null, hasGap: true, after }
  }

  const [before, expression = null, after = ''] = sentence.split(MARK)
  return { before, expression, hasGap: false, after }
}

/** La phrase corrigée, en texte simple, pour le bilan de la série. */
export function getCorrectedSentence(sentence: string, solution: string): string {
  const { before, expression, hasGap, after } = parseSentence(sentence)

  if (hasGap) return before + solution + after

  return expression ? `« ${expression} » : ${solution}` : `${before} ${solution}`
}
