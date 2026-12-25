import type { ReactNode } from 'react'
import './RoomLayout.css'

type RoomLayoutProps = {
  title: string
  room: ReactNode
  /** Une aide, à côté du titre. */
  help?: ReactNode
  /** Le lieu est fermé : la lumière baisse. */
  isNight?: boolean
  children: ReactNode
}

function RoomLayout({ title, room, help, isNight = false, children }: RoomLayoutProps) {
  return (
    <div className={isNight ? 'room-layout room-layout-night' : 'room-layout'}>
      {room}

      <div className="room-panel">
        <div className="room-title">
          <h2>{title}</h2>
          {help}
        </div>
        {children}
      </div>
    </div>
  )
}

export default RoomLayout
