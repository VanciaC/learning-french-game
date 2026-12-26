/** Un petit mot collé devant un autre : l'eau, d'abord, qu'elle. */
const ELISION = /^(?:[ldjmtsnc]|qu|jusqu|lorsqu|puisqu|quoiqu)'/

/** « L’Eau  vive » devient « l'eau vive » : la forme sous laquelle un mot est rangé. */
export function normalize(text: string): string {
  return text.normalize('NFC').replaceAll('’', "'").toLowerCase().split(/\s+/).filter(Boolean).join(' ')
}

export function getWords(text: string): string[] {
  return normalize(text).match(/[\p{L}\p{N}-]+/gu) ?? []
}

/** Les façons de chercher un mot, de la plus fidèle à la plus simple : « l'eau », puis « eau » ; « dit-il », puis « dit ». */
export function getSpellings(text: string): string[] {
  const whole = normalize(text).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
  const alone = whole.replace(ELISION, '')

  return [...new Set([whole, alone, alone.split('-')[0]])].filter(Boolean)
}
