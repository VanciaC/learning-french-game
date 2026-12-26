import { useRef, useState } from 'react'
import { useProgress } from '../../hooks/useProgress'
import { FIRST_CHAPTER, type Chapter } from '../../progress/chapters'
import ProgressPanel from '../ProgressPanel/ProgressPanel'
import ProgressWall from '../ProgressWall/ProgressWall'
import RoomLayout from '../RoomLayout/RoomLayout'

/** Les thèmes de français déjà sus, en patchwork. */
function ProgressSection({ isNight, onLeave }: { isNight: boolean; onLeave: () => void }) {
  const { themes, error } = useProgress()
  const [chapter, setChapter] = useState(FIRST_CHAPTER)
  const wallRef = useRef<HTMLDivElement>(null)

  /** Sur un téléphone, le mur est au-dessus des catégories : on remonte pour le voir. */
  function openChapter(next: Chapter) {
    setChapter(next)
    wallRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <RoomLayout
      title="Mes progrès"
      placeId="workshop"
      isNight={isNight}
      room={<ProgressWall ref={wallRef} chapter={chapter} themes={themes ?? []} />}
    >
      {error && <p role="alert">{error}</p>}
      {themes && <ProgressPanel themes={themes} chapter={chapter} isNight={isNight} onSelect={openChapter} onLeave={onLeave} />}
    </RoomLayout>
  )
}

export default ProgressSection
