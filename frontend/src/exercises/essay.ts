/** Même limite que dans l'API. */
export const MAX_ESSAY_LENGTH = 6000

export const BLANK_COPY = '(copie blanche)'

/** Au DALF, un mot est ce qui se trouve entre deux espaces : « c’est-à-dire » compte pour un seul. */
export function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length
}

export function isBlankCopy(answer: string | null): boolean {
  return answer === BLANK_COPY
}

function getKey(exerciseId: number): string {
  return `essay-${exerciseId}`
}

/** Le brouillon reste dans le navigateur : une page rechargée ne fait pas perdre une heure de travail. */
export function readDraft(exerciseId: number): string {
  return localStorage.getItem(getKey(exerciseId)) ?? ''
}

export function saveDraft(exerciseId: number, text: string) {
  localStorage.setItem(getKey(exerciseId), text)
}

export function deleteDraft(exerciseId: number) {
  localStorage.removeItem(getKey(exerciseId))
}
