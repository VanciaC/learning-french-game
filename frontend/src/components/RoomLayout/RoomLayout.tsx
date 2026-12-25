import type { ReactNode } from 'react'
import type { PlaceId } from '../../village/places'
import Ambience from '../Ambience/Ambience'
import './RoomLayout.css'

/** Tous les décors sont dessinés sur 320 pixels de large. */
const ROOM_WIDTH = 320

type RoomLayoutProps = {
  title: string
  placeId: PlaceId
  room: ReactNode
  /** Une aide, à côté du titre. */
  help?: ReactNode
  /** Le lieu est fermé : la lumière baisse. */
  isNight?: boolean
  children: ReactNode
}

function RoomLayout({ title, placeId, room, help, isNight = false, children }: RoomLayoutProps) {
  return (
    <div className={isNight ? 'room-layout room-layout-night' : 'room-layout'}>
      <div className="room-scene">
        {room}
        <Ambience id={placeId} isNight={isNight} width={ROOM_WIDTH} />
      </div>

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
