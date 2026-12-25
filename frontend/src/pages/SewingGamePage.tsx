import { Link, useParams } from 'react-router'
import RoomLayout from '../components/RoomLayout/RoomLayout'
import SewingScene from '../components/SewingScene/SewingScene'
import StepGame from '../components/StepGame/StepGame'
import { useDay } from '../hooks/useDay'
import { useCreation } from '../hooks/useCreation'
import { GAMES } from '../minigames/games'
import { GARMENTS_PATH } from '../workshop/corners'
import { getFlaws } from '../workshop/flaws'
import { getQualityLevel } from '../workshop/quality'
import { useMusic } from '../sound/SoundContext'

function SewingGamePage() {
  const { day } = useDay()
  const isNight = day?.isNight ?? false
  useMusic(isNight ? 'night' : 'workshop')
  const { id } = useParams()
  const { creation, setCreation, tools, error } = useCreation(Number(id))

  if (!creation) return <div className="room-layout">{error && <p role="alert">{error}</p>}</div>

  const step = creation.currentStep

  if (step) {
    const info = GAMES[step]

    return (
      <StepGame
        key={step}
        creation={creation}
        step={step}
        info={info}
        isNight={isNight}
        tool={tools.find(({ code }) => code === info.toolCode)}
        onNext={setCreation}
      />
    )
  }

  const level = creation.quality === null ? null : getQualityLevel(creation.quality)

  return (
    <RoomLayout
      title={creation.name}
      placeId="workshop"
      isNight={isNight}
      room={<SewingScene garment={creation} flaws={getFlaws(creation)} quality={creation.quality} />}
    >
      {level && (
        <section className="step-result">
          <h3>{level.title}</h3>
          <p>C’est fini ! Qualité : {creation.quality} %</p>
          <p>{level.comment}</p>
          <p>Tu peux le vendre {creation.price} sous à une cliente.</p>
          <Link className="main-button" to={GARMENTS_PATH}>Voir mes vêtements</Link>
        </section>
      )}
    </RoomLayout>
  )
}

export default SewingGamePage
