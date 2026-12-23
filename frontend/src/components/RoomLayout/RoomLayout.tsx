import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { PlaceId } from '../../village/places'
import './RoomLayout.css'

type RoomLayoutProps = {
  title: string
  placeId: PlaceId
  room: ReactNode
  shortcut?: { path: string; label: string }
  children: ReactNode
}

function RoomLayout({ title, placeId, room, shortcut, children }: RoomLayoutProps) {
  return (
    <div className="room-layout">
      {room}

      <div className="room-panel">
        <h2>{title}</h2>
        <nav className="room-nav" aria-label="Sortie">
          <Link to="/" state={{ from: placeId }}>Retour au village</Link>
          {shortcut && <Link to={shortcut.path}>{shortcut.label}</Link>}
        </nav>
        {children}
      </div>
    </div>
  )
}

export default RoomLayout
