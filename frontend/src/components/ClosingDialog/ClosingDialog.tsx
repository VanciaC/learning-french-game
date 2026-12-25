import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { GUIDE } from '../../tutorial/guide'
import { LAST_CALL } from '../../village/places'
import Speech from '../Speech/Speech'
import './ClosingDialog.css'

type ClosingDialogProps = {
  onEndDay: () => void
  onClose: () => void
}

/** Lucette prévient avant de tirer les volets : c'est le moment d'acheter ce qui manque. */
function ClosingDialog({ onEndDay, onClose }: ClosingDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => dialogRef.current?.showModal(), [])

  function endDay() {
    onClose()
    onEndDay()
  }

  return (
    <dialog ref={dialogRef} className="closing-dialog" aria-label="La mercerie va fermer" onClose={onClose}>
      <h2 className="ribbon">La mercerie va fermer !</h2>
      <Speech {...GUIDE} text={LAST_CALL} />
      <div className="closing-actions">
        <Link className="main-button" to="/mercerie">Passer à la mercerie</Link>
        <button type="button" className="main-button night-button" onClick={endDay}>J’ai tout, bonne nuit</button>
      </div>
      <button type="button" className="closing-later" onClick={onClose}>Pas tout de suite</button>
    </dialog>
  )
}

export default ClosingDialog
