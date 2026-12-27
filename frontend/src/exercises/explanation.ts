/** Dans une explication, une ligne qui commence ainsi dit pourquoi une autre réponse ne va pas : « ✗ réponse : raison ». */
const OTHER_ANSWER = '✗ '
const SEPARATOR = '\u00a0: '

export type OtherAnswer = {
  answer: string
  reason: string
}

function readOtherAnswer(line: string): OtherAnswer {
  const [answer, ...reason] = line.slice(OTHER_ANSWER.length).split(SEPARATOR)

  return { answer, reason: reason.join(SEPARATOR) }
}

/** L'explication d'un côté, les autres réponses et leur raison de l'autre. */
export function parseExplanation(explanation: string | null): { lines: string[]; otherAnswers: OtherAnswer[] } {
  const all = explanation?.split('\n') ?? []

  return {
    lines: all.filter((line) => !line.startsWith(OTHER_ANSWER)),
    otherAnswers: all.filter((line) => line.startsWith(OTHER_ANSWER)).map(readOtherAnswer),
  }
}
