import { useEffect, useState, type ReactNode } from 'react'
import { fetchWords, removeWord, saveWord, updateWord } from '../api/words'
import { useAuth } from '../auth/AuthContext'
import type { NewWord, SavedWord } from '../types/SavedWord'
import { NotebookContext, type PickedText } from './NotebookContext'

/** Change de carnet avec la joueuse : la clé recrée tout à chaque connexion. */
export function NotebookProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()

  return user ? <PlayerNotebook key={user.id}>{children}</PlayerNotebook> : children
}

function PlayerNotebook({ children }: { children: ReactNode }) {
  const [words, setWords] = useState<SavedWord[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [picked, pick] = useState<PickedText | null>(null)

  useEffect(() => {
    fetchWords().then(setWords).catch((err: Error) => setError(err.message))
  }, [])

  async function save(word: NewWord) {
    const saved = await saveWord(word)
    setWords((current) => [saved, ...(current ?? [])])
  }

  async function update(word: SavedWord) {
    const updated = await updateWord(word)
    setWords((current) => current && current.map((other) => (other.id === updated.id ? updated : other)))
  }

  async function remove(id: number) {
    await removeWord(id)
    setWords((current) => current && current.filter((word) => word.id !== id))
  }

  return (
    <NotebookContext value={{ words, error, isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false), picked, pick, save, update, remove }}>
      {children}
    </NotebookContext>
  )
}
