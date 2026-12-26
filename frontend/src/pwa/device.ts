/** Le jeu est-il déjà ouvert comme une appli ? */
export function isInstalled(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches
}

/** Seul Safari sur iPhone et iPad connaît `standalone` et a un écran tactile. Il n'a pas de bouton d'installation à offrir. */
export function isAppleMobile(): boolean {
  return 'standalone' in navigator && navigator.maxTouchPoints > 0
}
