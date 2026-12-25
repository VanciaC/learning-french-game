import type { ReactNode } from 'react'
import './DeskLayout.css'

type DeskLayoutProps = {
  /** Le décor du haut, qui montre l'avancée de la série. */
  wall: ReactNode
  /** Ce qu'on lit sur le bureau. */
  children: ReactNode
  /** La phrase affichée tant qu'il n'y a rien à lire. */
  hint: string
}

/** Une pièce où l'on lit : le mur en haut, le bureau et ses textes en bas. */
function DeskLayout({ wall, children, hint }: DeskLayoutProps) {
  return (
    <div className="desk-layout">
      <div className="desk-wall">{wall}</div>
      <div className="desk">
        {children ?? <p className="desk-hint">{hint}</p>}
      </div>
    </div>
  )
}

export default DeskLayout
