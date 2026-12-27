function isDisplayedAs(mode: string): boolean {
  return window.matchMedia(`(display-mode: ${mode})`).matches
}

/** Le jeu est-il déjà ouvert depuis son icône ? Un onglet qu'on a mis en plein écran n'est pas une appli. */
export function isInstalled(): boolean {
  return isDisplayedAs('standalone') || isDisplayedAs('minimal-ui') || (isDisplayedAs('fullscreen') && !document.fullscreenElement)
}

/** Le système cache déjà ses barres, parce que le manifeste le demande. */
export function isFullscreenApp(): boolean {
  return isDisplayedAs('fullscreen') && !document.fullscreenElement
}

/** Seul Safari sur iPhone et iPad connaît `standalone` et a un écran tactile. Il n'a pas de bouton d'installation à offrir. */
export function isAppleMobile(): boolean {
  return 'standalone' in navigator && navigator.maxTouchPoints > 0
}
