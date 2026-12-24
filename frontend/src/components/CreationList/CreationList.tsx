import { Link } from 'react-router'
import { GAMES } from '../../minigames/games'
import type { Creation } from '../../types/Sewing'
import { getFlaws } from '../../workshop/flaws'
import { getQualityLevel } from '../../workshop/quality'
import { listSteps, STEP_NAMES } from '../../workshop/steps'
import GarmentIcon from '../GarmentIcon/GarmentIcon'
import './CreationList.css'

type CreationListProps = {
  creations: Creation[]
}

function CreationProgress({ id, steps, currentStep, quality }: Creation) {
  if (quality !== null) return <p>{getQualityLevel(quality).title}, qualité {quality} %</p>
  if (!currentStep) return null

  return (
    <>
      <p>À faire : {listSteps(steps.slice(steps.indexOf(currentStep)))}</p>
      {GAMES[currentStep] ? (
        <Link to={`/atelier/creations/${id}`}>Continuer : {STEP_NAMES[currentStep]}</Link>
      ) : (
        <p>Le mini-jeu {STEP_NAMES[currentStep]} arrive bientôt.</p>
      )}
    </>
  )
}

function CreationList({ creations }: CreationListProps) {
  return (
    <section className="creations">
      <h3>Mes vêtements</h3>

      {creations.length === 0 ? (
        <p>Rien sur l’établi pour l’instant.</p>
      ) : (
        <ul>
          {creations.map((creation) => (
            <li key={creation.id}>
              <GarmentIcon garment={creation} flaws={getFlaws(creation)} />
              <div>
                <h4>{creation.name}</h4>
                <CreationProgress {...creation} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default CreationList
