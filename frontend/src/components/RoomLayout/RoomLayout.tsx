import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { PlaceId } from '../../village/places'
import InfoBubble from '../InfoBubble/InfoBubble'
import './RoomLayout.css'

type RoomLayoutProps = {
  title: string
  placeId: PlaceId
  room: ReactNode
  shortcut?: { path: string; label: string }
  /** Les règles, rangées dans une bulle à côté de la sortie. */
  rules?: ReactNode
  children: ReactNode
}

function RoomLayout({ title, placeId, room, shortcut, rules, children }: RoomLayoutProps) {
  return (
    <div className="room-layout">
      {room}

      <div className="room-panel">
        <h2>{title}</h2>
        <div className="room-actions">
          <nav className="room-nav" aria-label="Sortie">
            <Link to="/" state={{ from: placeId }}>Retour au village</Link>
            {shortcut && <Link to={shortcut.path}>{shortcut.label}</Link>}
          </nav>
          {rules && <InfoBubble title="Comment jouer">{rules}</InfoBubble>}
        </div>
        {children}
      </div>
    </div>
  )
}

export default RoomLayout
