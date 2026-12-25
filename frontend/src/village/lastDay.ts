import type { Day } from '../types/Day'

const KEY = 'lastDay'

/** Ce qu'on savait en quittant la page d'avant : l'écran s'ouvre tout de suite de jour ou de nuit, sans clignoter. */
export function getLastDay(): Day | null {
  const saved = sessionStorage.getItem(KEY)

  return saved ? JSON.parse(saved) : null
}

export function rememberDay(day: Day): void {
  sessionStorage.setItem(KEY, JSON.stringify(day))
}

/** À la déconnexion : la nuit appartient à un compte. */
export function forgetDay(): void {
  sessionStorage.removeItem(KEY)
}
