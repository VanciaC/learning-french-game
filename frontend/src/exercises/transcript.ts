export type Turn = {
  speaker: string
  text: string
}

/** « Inès : Bonjour ! » donne qui parle, et ce qui est dit. */
export function parseTurn(paragraph: string): Turn {
  const [, speaker, text] = paragraph.match(/^([^:]+?)\s:\s(.+)$/s) ?? [null, '', paragraph]

  return { speaker, text }
}
