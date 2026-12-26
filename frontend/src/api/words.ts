import type { NewWord, SavedWord } from '../types/SavedWord'
import { authFetch } from './authFetch'

const URL = '/api/me/words'

export async function fetchWords(): Promise<SavedWord[]> {
  const res = await authFetch(URL)
  if (!res.ok) throw new Error('Impossible de lire tes mots, recharge la page')

  return res.json()
}

export async function saveWord(word: NewWord): Promise<SavedWord> {
  const res = await authFetch(URL, 'POST', word)
  if (res.status === 409) throw new Error('Ce mot est déjà dans ton carnet')
  if (!res.ok) throw new Error('Impossible de garder ce mot, réessaie')

  return res.json()
}

export async function updateWord({ id, definition, known }: SavedWord): Promise<SavedWord> {
  const res = await authFetch(`${URL}/${id}`, 'PATCH', { definition, known })
  if (!res.ok) throw new Error('Impossible de modifier ce mot, réessaie')

  return res.json()
}

export async function removeWord(id: number): Promise<void> {
  const res = await authFetch(`${URL}/${id}`, 'DELETE')
  if (!res.ok) throw new Error('Impossible de retirer ce mot, réessaie')
}
