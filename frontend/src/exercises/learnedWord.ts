import { CONNECTOR } from '../notebook/senses'
import type { SeriesExercise } from '../types/Series'
import type { PlaceId } from '../village/places'
import { parseExplanation } from './explanation'
import { parseSentence } from './sentence'

export type LearnedWord = {
  text: string
  sentence: string
  /** Ce que le jeu vient d'en dire : l'explication est déjà vérifiée, et elle colle à la phrase. */
  lesson: string
  /** Le pont ne travaille que les connecteurs. Ailleurs, le dictionnaire le dira. */
  nature: string | null
  place: PlaceId
}

/** « Que veut dire « avec aplomb » ? » : l'expression suit la question. */
const ASKED = /(?:(?:que veut|veulent) dire|que signifie|qu’est-ce (?:que|qu’une?)|veut-(?:il|elle) dire par)[^«»]*«\s(.+?)\s»/i
/** « Avoir le trac », c'est… », ou « Ça marche. » Que veut-il dire ? » : l'expression est juste avant. */
const DEFINED = /«\s([^«»]+)\s»[^«»]*(?:c’est…|que veut-(?:il|elle) dire\s\?)$/i
const MAX_WORDS = 14

function findAskedWord(sentence: string): string | null {
  const text = (ASKED.exec(sentence) ?? DEFINED.exec(sentence))?.[1].replace(/[.!?\s]+$/, '')

  return text && text.split(' ').length <= MAX_WORDS ? text : null
}

/** En tête de phrase, « Bien que » se range à « bien que ». */
function lowerFirst(text: string): string {
  return text[0].toLowerCase() + text.slice(1)
}

/**
 * Les mots et les expressions qu'une question corrigée vient d'apprendre, le plus important d'abord.
 * Aucun quand on n'y travaille pas un mot : on peut toujours en sélectionner un dans le texte.
 */
export function getLearnedWords({ place, theme, sentence, solution, explanation, ideasNeeded }: SeriesExercise): LearnedWord[] {
  if (solution === null || ideasNeeded !== null) return []

  const { before, expression, hasGap, after } = parseSentence(sentence)
  const { lines, otherAnswers } = parseExplanation(explanation)
  const origin = { nature: place === 'bridge' ? CONNECTOR : null, place }

  if (hasGap) {
    // « Tout dépend du budget » apprend une règle, pas un mot.
    if (theme === 'error') return []

    const toWord = (answer: string) => (before.trim() === '' ? lowerFirst(answer) : answer)

    return [
      { ...origin, text: toWord(solution), sentence: `${before}${solution}${after}`.trim(), lesson: lines[0] ?? '' },
      // Une mauvaise réponse n'a pas de phrase à elle : elle est rangée seule.
      ...otherAnswers.map(({ answer, reason }) => ({ ...origin, text: toWord(answer), sentence: toWord(answer), lesson: reason })),
    ]
  }

  // À la bibliothèque, les étoiles marquent aussi le titre d'un livre ou d'un film.
  const asked = place === 'library' && theme !== 'vocabulary' ? null : expression
  // Au moulin, « c'est… » attend le rôle d'une phrase, pas le sens d'un mot.
  const text = asked ?? (place === 'mill' ? null : findAskedWord(sentence))

  return text ? [{ ...origin, text, sentence: `${before}${expression ?? ''}${after}`.trim(), lesson: solution }] : []
}
