import { useSyncExternalStore } from 'react'
import { isAppleMobile, isInstalled } from '../../pwa/device'
import { installPrompt } from '../../pwa/installPrompt'
import './InstallButton.css'

/** Installe le jeu comme une appli. Rien ne s'affiche si c'est déjà fait, ou si le navigateur ne sait pas le faire. */
function InstallButton() {
  const isAvailable = useSyncExternalStore(installPrompt.subscribe, installPrompt.isAvailable)

  if (isInstalled()) return null

  if (isAvailable) {
    return <button type="button" onClick={installPrompt.show}>Installer le jeu</button>
  }

  if (!isAppleMobile()) return null

  return (
    <details className="install-help">
      <summary>Installer le jeu</summary>
      <p>Dans Safari, touche <strong>Partager</strong> (parfois rangé dans le menu de la page), puis <strong>Sur l’écran d’accueil</strong>.</p>
    </details>
  )
}

export default InstallButton
