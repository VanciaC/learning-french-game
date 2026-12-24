import { useParams } from 'react-router'
import RoomLayout from '../components/RoomLayout/RoomLayout'
import SewingScene from '../components/SewingScene/SewingScene'
import StepGame from '../components/StepGame/StepGame'
import { useCreation } from '../hooks/useCreation'
import { GAMES } from '../minigames/games'
import { getFlaws } from '../workshop/flaws'
import { STEP_NAMES } from '../workshop/steps'

function SewingGamePage() {
  const { id } = useParams()
  const { creation, setCreation, tools, error } = useCreation(Number(id))

  if (!creation) return <div className="room-layout">{error && <p role="alert">{error}</p>}</div>

  const step = creation.currentStep
  const info = step && GAMES[step]

  if (step && info) {
    return (
      <StepGame
        key={step}
        creation={creation}
        step={step}
        info={info}
        tool={tools.find(({ code }) => code === info.toolCode)}
        onNext={setCreation}
      />
    )
  }

  return (
    <RoomLayout
      title={creation.name}
      placeId="workshop"
      shortcut={{ path: '/atelier?coin=couture', label: 'Retour à l’atelier' }}
      room={<SewingScene garment={creation} flaws={getFlaws(creation)} />}
    >
      {step ? (
        <p>Étape suivante : {STEP_NAMES[step]}. Ce mini-jeu arrive bientôt, ton vêtement t’attend à l’atelier.</p>
      ) : (
        <p>C’est fini ! Qualité : {creation.quality} %</p>
      )}
    </RoomLayout>
  )
}

export default SewingGamePage
