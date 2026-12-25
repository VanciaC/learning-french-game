import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import DialogBox from '../../components/DialogBox/DialogBox'
import VillageMap from '../../components/VillageMap/VillageMap'
import { useQuests } from '../../hooks/useQuests'
import { getPlace, type PlaceId } from '../../village/places'
import { useWalk } from '../../village/useWalk'
import { useLocation } from 'react-router'
import { COURSE_CODE } from '../../village/course'

const START: PlaceId = 'bridge'

function VillagePage() {
  const { updateCoins } = useAuth()
  const { quests, error, completing, complete } = useQuests(COURSE_CODE, updateCoins)
  const location = useLocation()
  const start: PlaceId = location.state?.from ?? START
  const [selectedId, setSelectedId] = useState<PlaceId>(start)
  const { walk, walkTo } = useWalk(getPlace(start).door)

  const place = getPlace(selectedId)
  const quest = quests.find((candidate) => candidate.place === selectedId)

  function handleSelect(id: PlaceId) {
    setSelectedId(id)
    walkTo(getPlace(id).door)
  }

  return (
    <div className="village">
      <VillageMap quests={quests} selectedId={selectedId} walk={walk} onSelect={handleSelect} />
      <DialogBox
        place={place}
        quest={quest}
        error={error}
        completing={completing}
        arrived={walk.seconds === 0}
        onComplete={complete}
      />
    </div>
  )
}

export default VillagePage
