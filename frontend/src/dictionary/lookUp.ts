import { loadBucket, type Entry } from './buckets'
import { matchExpression, type TextWord } from './matchExpression'
import { getSpellings, getWords, normalize } from './text'

export type Finding = { title: string; entries: Entry[] }

/** On ne cherche une expression qu'autour du mot touché. */
const REACH = 12

async function getLemmas(word: string): Promise<string[]> {
  return (await loadBucket(word)).forms[word] ?? []
}

async function findEntry(title: string): Promise<Finding | null> {
  const entries = (await loadBucket(title)).entries[title]

  return entries ? { title, entries } : null
}

/** Le premier mot connu, sous sa forme du texte et sous ses formes de base. */
async function findWord(text: string): Promise<Finding[]> {
  for (const spelling of getSpellings(text)) {
    const titles = [spelling, ...await getLemmas(spelling)]
    const findings = (await Promise.all(titles.map(findEntry))).filter((finding) => finding !== null)
    if (findings.length > 0) return findings
  }

  return []
}

/** Les expressions qui passent par le texte choisi, dans sa phrase. */
async function findExpressions(chosen: string[], sentence: string): Promise<Finding[]> {
  const all = getWords(sentence)
  const start = Math.max(0, all.findIndex((_, index) => chosen.every((word, offset) => all[index + offset] === word)))
  const from = Math.max(0, start - REACH)
  const around = all.slice(from, start + chosen.length + REACH)
  const words: TextWord[] = await Promise.all(around.map(async (text) => ({ text, lemmas: await getLemmas(text) })))

  const touched = words.slice(start - from, start - from + chosen.length)
  const keys = [...new Set(touched.flatMap(({ text, lemmas }) => [text, ...lemmas]))]
  const lists = await Promise.all(keys.map(async (key) => (await loadBucket(key)).expressions[key] ?? []))

  const isInside = (position: number) => position >= start - from && position < start - from + chosen.length
  const matches = [...new Set(lists.flat())]
    .map((title) => ({ title, positions: matchExpression(getWords(title), words) ?? [] }))
    // Plusieurs mots choisis : l'expression doit tenir dedans. Un seul : il doit en faire partie.
    .filter(({ positions }) => positions.length > 0 && (chosen.length > 1 ? positions.every(isInside) : positions.some(isInside)))
    .sort((a, b) => b.positions.length - a.positions.length)
  // « Avoir la tête » n'apprend rien quand on a déjà trouvé « avoir la grosse tête ».
  const longest = matches.filter(({ positions }, index) => (
    !matches.slice(0, index).some((longer) => positions.every((position) => longer.positions.includes(position)))
  ))
  const findings = await Promise.all(longest.map(({ title }) => findEntry(title)))

  return findings.filter((finding) => finding !== null)
}

/** Cherche un mot ou une expression. La phrase aide à voir que « noir » vient de « broyer du noir ». */
export async function lookUp(text: string, sentence: string): Promise<Finding[]> {
  const chosen = getWords(text)
  if (chosen.length === 0) return []

  const isOneWord = !normalize(text).includes(' ')
  // « L'eau » compte pour deux mots, mais c'est « eau » qu'on cherche.
  const touched = isOneWord ? chosen.slice(-1) : chosen
  const [expressions, words] = await Promise.all([
    findExpressions(touched, sentence.includes(text) ? sentence : text),
    isOneWord ? findWord(text) : findEntry(normalize(text)).then((finding) => (finding ? [finding] : [])),
  ])
  const titles = new Set(words.map(({ title }) => title))

  return isOneWord
    ? [...expressions.filter(({ title }) => !titles.has(title)), ...words]
    : [...words, ...expressions.filter(({ title }) => !titles.has(title))]
}
