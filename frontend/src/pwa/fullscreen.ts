import { isFullscreenApp, isInstalled } from './device'

const KEY = 'fullscreen'

/** Elle vient d'en sortir par un geste du téléphone : on ne l'y remet pas de force. */
let hasLeft = false

/** Sans choix de sa part, le plein écran va avec l'icône : dans un onglet, on ne prend pas tout l'écran sans demander. */
function isWanted(): boolean {
  const choice = localStorage.getItem(KEY)

  return choice === null ? isInstalled() : choice === 'on'
}

function enter() {
  // Le téléphone peut refuser : on joue alors comme avant.
  document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => undefined)
}

/** Le plein écran, pour les téléphones qui gardent une barre en haut du jeu. */
export const fullscreen = {
  /** Utile seulement avec un écran tactile, si le téléphone sait le faire et ne le fait pas déjà. */
  isAvailable: () => document.fullscreenEnabled && navigator.maxTouchPoints > 0 && !isFullscreenApp(),

  isActive: () => document.fullscreenElement !== null,

  subscribe(notify: () => void) {
    document.addEventListener('fullscreenchange', notify)

    return () => document.removeEventListener('fullscreenchange', notify)
  },

  /** Un navigateur n'accepte le plein écran qu'après un geste : on attend le premier toucher. */
  listen() {
    document.addEventListener('click', () => {
      if (!hasLeft && !fullscreen.isActive() && fullscreen.isAvailable() && isWanted()) enter()
    })
    document.addEventListener('fullscreenchange', () => {
      hasLeft = !fullscreen.isActive()
    })
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') hasLeft = false
    })
  },

  toggle() {
    const isActive = fullscreen.isActive()
    localStorage.setItem(KEY, isActive ? 'off' : 'on')

    if (isActive) document.exitFullscreen()
    else enter()
  },
}
