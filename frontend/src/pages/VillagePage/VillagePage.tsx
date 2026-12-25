import { useState } from 'react'
import DayTracker from '../../components/DayTracker/DayTracker'
import DialogBox from '../../components/DialogBox/DialogBox'
import InfoBubble from '../../components/InfoBubble/InfoBubble'
import TutorialNotice from '../../components/TutorialNotice/TutorialNotice'
import VillageMap from '../../components/VillageMap/VillageMap'
import { getPortrait } from '../../exercises/ExerciseGame'
import { useDay } from '../../hooks/useDay'
import { useQuests } from '../../hooks/useQuests'
import { useTutorial } from '../../hooks/useTutorial'
import { useHero } from '../../hero/HeroContext'
import { GUIDE } from '../../tutorial/guide'
import { getNextStep } from '../../tutorial/steps'
import { getPlace, type PlaceId } from '../../village/places'
import { useWalk } from '../../village/useWalk'
import { useLocation } from 'react-router'
import { COURSE_CODE } from '../../village/course'
import { useMusic } from '../../sound/SoundContext'

const START: PlaceId = 'bridge'

function VillagePage() {
  const { day, isNightFalling, error: dayError, end } = useDay()
  const isNight = day?.isNight ?? false
  useMusic(isNight ? 'night' : 'village')
  const { hero } = useHero()
  const { quests, error } = useQuests(COURSE_CODE)
  const progress = useTutorial()
  const location = useLocation()
  const start: PlaceId = location.state?.from ?? START
  const [selectedId, setSelectedId] = useState<PlaceId>(start)
  const { walk, walkTo } = useWalk(getPlace(start).door)

  const place = getPlace(selectedId)
  const quest = quests.find((candidate) => candidate.place === selectedId)

  const step = progress ? getNextStep(progress) : undefined

  function handleSelect(id: PlaceId) {
    setSelectedId(id)
    walkTo(getPlace(id).door)
  }

  return (
    <div className="village">
      <VillageMap
        isNight={isNight}
        isNightFalling={isNightFalling}
        quests={quests}
        selectedId={selectedId}
        guidedId={step?.placeId}
        walk={walk}
        onSelect={handleSelect}
      />

      <div className="village-guide">
        {day && <DayTracker day={day} onSelect={handleSelect} onEndDay={end} />}
        {step && (
          <TutorialNotice step={step} isThere={step.placeId === selectedId} onGo={() => handleSelect(step.placeId)} />
        )}
        <InfoBubble title="Comment marche le village" portrait={getPortrait(GUIDE, isNight)}>
          <p>
            Besoin d’un rappel, <strong className="hero-name">{hero.name}</strong>&nbsp;? Ici, les sous se gagnent en français. Chaque lieu a son jeu et son habitant, et tous préparent au DALF C1.
          </p>
          <p>
            Avec tes sous, tu achètes chez moi de quoi coudre, et tu vends ce que tu as cousu.
            Plus tu travailles ton français, plus les clientes viennent !
          </p>
          <p>
            Dans chaque lieu, une série suffit pour ta tournée du jour, et tu peux en faire trois payées.
            Le champ des révisions et l’académie n’en font pas partie : tu y vas quand tu veux, avec un seul examen par jour.
            Quand la tournée est finie, tu laisses tomber la nuit si tu veux, et tu t’entraînes partout sans limite.
          </p>
          <p>Touche un lieu sur la carte pour t’y rendre, puis choisis «&nbsp;Entrer&nbsp;».</p>
        </InfoBubble>
      </div>

      <DialogBox
        place={place}
        quest={quest}
        error={error ?? dayError}
        day={day}
        arrived={walk.seconds === 0}
      />
    </div>
  )
}

export default VillagePage
