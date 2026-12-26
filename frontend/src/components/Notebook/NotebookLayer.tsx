import { useNotebook } from '../../notebook/NotebookContext'
import WordCard from '../WordCard/WordCard'
import WordPicker from '../WordPicker/WordPicker'
import { useAuth } from '../../auth/AuthContext'
import Notebook from './Notebook'

/** Le carnet et la fiche d'un mot, par-dessus toutes les pages : on ne quitte jamais sa série. */
function NotebookLayer() {
  const { user } = useAuth()
  const { isOpen, picked } = useNotebook()

  if (!user) return null

  return (
    <>
      <WordPicker />
      {isOpen && <Notebook />}
      {picked && <WordCard picked={picked} />}
    </>
  )
}

export default NotebookLayer
