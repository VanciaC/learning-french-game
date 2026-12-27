import { useSyncExternalStore } from 'react'
import { fullscreen } from '../../pwa/fullscreen'

/** Rien ne s'affiche si le jeu prend déjà tout l'écran, ou si l'appareil ne sait pas le faire. */
function FullscreenButton() {
  const isActive = useSyncExternalStore(fullscreen.subscribe, fullscreen.isActive)

  if (!fullscreen.isAvailable()) return null

  return (
    <button type="button" onClick={fullscreen.toggle}>
      {isActive ? 'Quitter le plein écran' : 'Plein écran'}
    </button>
  )
}

export default FullscreenButton
