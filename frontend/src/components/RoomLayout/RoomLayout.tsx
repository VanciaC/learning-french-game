import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { PlaceId } from '../../village/places'
import Ambience from '../Ambience/Ambience'
import Tabs from '../Tabs/Tabs'
import './RoomLayout.css'

/** Tous les décors sont dessinés sur 320 pixels de large. */
const ROOM_WIDTH = 320

/** Ce qu'on lit dans le décor pendant qu'on répond dans le panneau. */
export type Reading = {
  /** Un nouveau document s'ouvre toujours sur lui-même : il faut le lire avant de répondre. */
  id: string
  name: string
  /** L'onglet d'à côté : la question, les corrections… */
  panelName: string
}

type RoomLayoutProps = {
  title: string
  placeId: PlaceId
  room: ReactNode
  /** Une aide, à côté du titre. */
  help?: ReactNode
  /** Sur téléphone, le document et le panneau ont alors chacun leur onglet : on passe de l'un à l'autre sans défiler. */
  reading?: Reading | null
  /** Le lieu est fermé : la lumière baisse. */
  isNight?: boolean
  children: ReactNode
}

function RoomLayout({ title, placeId, room, help, reading = null, isNight = false, children }: RoomLayoutProps) {
  /** Le document pour lequel on a ouvert le panneau. */
  const [answeredId, setAnsweredId] = useState<string | null>(null)
  const panelScroll = useRef(0)
  const view = reading && answeredId !== reading.id ? 'document' : 'panel'

  // On retrouve le panneau là où on l'avait laissé.
  useLayoutEffect(() => {
    if (view === 'panel' && panelScroll.current > 0) window.scrollTo(0, panelScroll.current)
  }, [view])

  function show(next: 'document' | 'panel') {
    if (view === 'panel') panelScroll.current = window.scrollY
    setAnsweredId(next === 'panel' && reading ? reading.id : null)
  }

  const classes = ['room-layout', isNight && 'room-layout-night', reading && `room-reading room-reading-${view}`]

  return (
    <div className={classes.filter(Boolean).join(' ')}>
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

      {reading && (
        <div className="room-tabs">
          <Tabs
            label="Lire ou répondre"
            options={[{ id: 'document', name: reading.name }, { id: 'panel', name: reading.panelName }]}
            selectedId={view}
            onSelect={show}
          />
        </div>
      )}
    </div>
  )
}

export default RoomLayout
