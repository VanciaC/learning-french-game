export type Turn = {
  speaker: string
  text: string
}

/** « Inès : Bonjour ! » donne qui parle, et ce qui est dit. */
export function parseTurn(paragraph: string): Turn {
  const [, speaker, text] = paragraph.match(/^([^:]+?)\s:\s(.+)$/s) ?? [null, '', paragraph]

  return { speaker, text }
}

/** Coupe après un point : certains navigateurs s'arrêtent au milieu d'un texte trop long. */
export function splitSentences(text: string): string[] {
  return text.split(/(?<=[.!?…])\s(?=[\p{Lu}«])/u)
}
