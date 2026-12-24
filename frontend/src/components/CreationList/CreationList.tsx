import type { Creation } from '../../types/Sewing'
import { listSteps } from '../../workshop/steps'
import GarmentIcon from '../GarmentIcon/GarmentIcon'
import './CreationList.css'

type CreationListProps = {
  creations: Creation[]
}

function CreationList({ creations }: CreationListProps) {
  return (
    <section className="creations">
      <h3>En cours</h3>

      {creations.length === 0 ? (
        <p>Rien sur l’établi pour l’instant.</p>
      ) : (
        <ul>
          {creations.map((creation) => (
            <li key={creation.id}>
              <GarmentIcon garment={creation} />
              <div>
                <h4>{creation.name}</h4>
                <p>À faire : {listSteps(creation.steps)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default CreationList
