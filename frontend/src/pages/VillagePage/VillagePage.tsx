import { useState } from 'react'
import DialogBox from '../../components/DialogBox/DialogBox'
import InfoBubble from '../../components/InfoBubble/InfoBubble'
import TutorialNotice from '../../components/TutorialNotice/TutorialNotice'
import VillageMap from '../../components/VillageMap/VillageMap'
import { useQuests } from '../../hooks/useQuests'
import { useTutorial } from '../../hooks/useTutorial'
import { GUIDE } from '../../tutorial/guide'
import { getNextStep } from '../../tutorial/steps'
import { getPlace, type PlaceId } from '../../village/places'
import { useWalk } from '../../village/useWalk'
import { useLocation } from 'react-router'
import { COURSE_CODE } from '../../village/course'
import { useMusic } from '../../sound/SoundContext'

const START: PlaceId = 'bridge'

function VillagePage() {
  useMusic('village')
  const { quests, error } = useQuests(COURSE_CODE)
  const progress = useTutorial()
  const location = useLocation()
  const start: PlaceId = location.state?.from ?? START
  const [selectedId, setSelectedId] = useState<PlaceId>(start)
  const { walk, walkTo } = useWalk(getPlace(start).door)

  const place = getPlace(selectedId)
  const quest = quests.find((candidate) => candidate.place === selectedId)

  const step = progress ? getNextStep(progress) : undefined
  const isNewcomer = step?.id === 'learn' && !location.state?.from

  function handleSelect(id: PlaceId) {
    setSelectedId(id)
    walkTo(getPlace(id).door)
  }

  return (
    <div className="village">
      <VillageMap quests={quests} selectedId={selectedId} guidedId={step?.placeId} walk={walk} onSelect={handleSelect} />

      <div className="village-guide">
        {step && (
          <TutorialNotice step={step} isThere={step.placeId === selectedId} onGo={() => handleSelect(step.placeId)} />
        )}
        <InfoBubble title="Bienvenue au village !" portrait={GUIDE.portrait} opensAtStart={isNewcomer}>
          <p>
            Je suis Lucette, la mercière. L’atelier au bout de la rue dormait depuis des années : tiens, voici la clé.
            Ici, les sous se gagnent en français. Chaque lieu a son jeu et son habitant, et tous préparent au DALF C1.
          </p>
          <p>
            Avec tes sous, tu achètes chez moi de quoi coudre, et tu vends ce que tu as cousu.
            Plus tu travailles ton français, plus les clientes viennent !
          </p>
          <p>Touche un lieu sur la carte pour t’y rendre, puis choisis «&nbsp;Entrer&nbsp;».</p>
        </InfoBubble>
      </div>

      <DialogBox
        place={place}
        quest={quest}
        error={error}
        arrived={walk.seconds === 0}
      />
    </div>
  )
}

export default VillagePage
