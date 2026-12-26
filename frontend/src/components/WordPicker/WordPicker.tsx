import { useEffect, useState } from 'react'
import { useNotebook, type PickedText } from '../../notebook/NotebookContext'
import { readSelection } from '../../notebook/selection'
import './WordPicker.css'

/** On attend que le doigt ait fini de choisir. Et la sélection s'efface juste avant le clic : il faut lui laisser le temps d'arriver. */
const DELAY = 250

/** Dès qu'un mot est sélectionné, n'importe où dans le jeu, propose de le garder. */
function WordPicker() {
  const { pick } = useNotebook()
  const [selected, setSelected] = useState<PickedText | null>(null)

  useEffect(() => {
    let timer = 0

    function handleChange() {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setSelected(readSelection(document.getSelection())), DELAY)
    }

    document.addEventListener('selectionchange', handleChange)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('selectionchange', handleChange)
    }
  }, [])

  if (!selected) return null

  function openCard() {
    pick(selected)
    setSelected(null)
    document.getSelection()?.removeAllRanges()
  }

  return (
    <button type="button" className="word-picker" onPointerDown={(event) => event.preventDefault()} onClick={openCard}>
      Garder <strong>« {selected.text} »</strong>
    </button>
  )
}

export default WordPicker
