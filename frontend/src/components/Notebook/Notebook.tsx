import { useEffect, useRef, useState } from 'react'
import { useDay } from '../../hooks/useDay'
import { useNotebook } from '../../notebook/NotebookContext'
import Tabs from '../Tabs/Tabs'
import ProgressSection from './ProgressSection'
import WordSection from './WordSection'
import './Notebook.css'

type Section = 'words' | 'progress'

const SECTIONS: { id: Section; name: string }[] = [
  { id: 'words', name: 'Mots enregistrés' },
  { id: 'progress', name: 'Mes progrès' },
]

/** Le carnet s'ouvre par-dessus la page, à tout moment. */
function Notebook() {
  const { close } = useNotebook()
  const { day } = useDay()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [section, setSection] = useState<Section>('words')
  const isNight = day?.isNight ?? false

  useEffect(() => dialogRef.current?.showModal(), [])

  return (
    <dialog ref={dialogRef} className="notebook" aria-label="Mon carnet" onClose={close}>
      <header className="notebook-bar">
        <Tabs label="Pages du carnet" options={SECTIONS} selectedId={section} onSelect={setSection} />
        <button type="button" className="notebook-close" onClick={close}>Fermer</button>
      </header>
      {section === 'words' ? <WordSection isNight={isNight} /> : <ProgressSection isNight={isNight} onLeave={close} />}
    </dialog>
  )
}

export default Notebook
