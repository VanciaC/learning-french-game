import { useState } from 'react'

const KEY = 'mini-game-landscape'

/** Sur téléphone, un mini-jeu se joue couché, en grand. On retient le choix de celle qui préfère rester debout. */
export function useLandscape(): [boolean, (isLandscape: boolean) => void] {
  const [isLandscape, setIsLandscape] = useState(() => localStorage.getItem(KEY) !== 'off')

  function choose(next: boolean) {
    localStorage.setItem(KEY, next ? 'on' : 'off')
    setIsLandscape(next)
  }

  return [isLandscape, choose]
}
