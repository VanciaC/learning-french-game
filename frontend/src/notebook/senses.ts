import type { Finding } from '../dictionary/lookUp'
import type { PickedText } from './NotebookContext'

/** La nature que le jeu donne lui-même : le Wiktionnaire n'a pas ce mot. */
export const CONNECTOR = 'connecteur'

const LESSON = 'dans cet exercice'

export type Sense = { title: string; nature: string; definition: string; isLesson?: boolean }

/** Tous les sens trouvés, à plat : la joueuse choisit celui de la phrase. L'explication du jeu passe devant. */
export function listSenses(findings: Finding[], { text, lesson }: Pick<PickedText, 'text' | 'lesson'>): Sense[] {
  const senses = findings.flatMap(({ title, entries }) => (
    entries.flatMap(([nature, definitions]) => definitions.map((definition) => ({ title, nature, definition })))
  ))
  if (!lesson) return senses

  // « Broyer du noir » se range mieux que « broie du noir ».
  const first = senses.find(({ title }) => title.includes(' ') === text.includes(' '))

  const definition = lesson[0].toUpperCase() + lesson.slice(1)
  // Le dictionnaire explique les connecteurs avec les mots du jeu : on ne le dit pas deux fois.
  const others = senses.filter((sense) => sense.definition !== `${definition}.`)

  return [{ title: first?.title ?? text, nature: LESSON, definition, isLesson: true }, ...others]
}
