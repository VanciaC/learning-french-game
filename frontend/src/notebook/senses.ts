import type { Finding } from '../dictionary/lookUp'
import type { PickedText } from './NotebookContext'

const LESSON = 'dans cet exercice'

export type Sense = { title: string; nature: string; definition: string; isLesson?: boolean }

/** Tous les sens trouvés, à plat : la joueuse choisit celui de la phrase. L'explication du jeu passe devant. */
export function listSenses(findings: Finding[], { text, lesson }: Pick<PickedText, 'text' | 'lesson'>): Sense[] {
  const senses = findings.flatMap(({ title, entries }) => (
    entries.flatMap(([nature, definitions]) => definitions.map((definition) => ({ title, nature, definition })))
  ))
  if (!lesson) return senses

  // « Broyer du noir » se range mieux que « broie du noir ».
  const isExpression = text.includes(' ')
  const [first] = senses.filter(({ nature }) => (nature === 'expression') === isExpression)

  return [{ title: first?.title ?? text, nature: LESSON, definition: lesson[0].toUpperCase() + lesson.slice(1), isLesson: true }, ...senses]
}
