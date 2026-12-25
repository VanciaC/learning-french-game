const GAP = '___'
const MARK = '*'

type Sentence = {
  before: string
  /** L'expression dont on cherche le sens, ou null si la phrase a un trou à remplir. */
  expression: string | null
  after: string
}

/** Une phrase a soit un trou (« Il pleut, ___ je reste. »), soit une expression entre étoiles (« Il *rit jaune*. »). */
export function parseSentence(sentence: string): Sentence {
  if (sentence.includes(GAP)) {
    const [before, after] = sentence.split(GAP)
    return { before, expression: null, after }
  }

  const [before, expression, after] = sentence.split(MARK)
  return { before, expression, after }
}

/** La phrase corrigée, en texte simple, pour le bilan de la série. */
export function getCorrectedSentence(sentence: string, solution: string): string {
  const { before, expression, after } = parseSentence(sentence)

  return expression === null ? before + solution + after : `« ${expression} » : ${solution}`
}
