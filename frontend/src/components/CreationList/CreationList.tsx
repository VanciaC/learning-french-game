import { Link } from 'react-router'
import type { Sale } from '../../hooks/useSewing'
import type { Creation, CreationStore } from '../../types/Sewing'
import { getFlaws } from '../../workshop/flaws'
import { getQualityLevel } from '../../workshop/quality'
import { listSteps, STEP_NAMES } from '../../workshop/steps'
import ClientQueue from '../ClientQueue/ClientQueue'
import GarmentIcon from '../GarmentIcon/GarmentIcon'
import SaleOffer from '../SaleOffer/SaleOffer'
import './CreationList.css'

type CreationListProps = {
  workbench: CreationStore
  unfinished: number
  lastSale: Sale | null
  busy: boolean
  onSell: (creation: Creation) => void
}

function CreationProgress({ id, steps, currentStep, quality }: Creation) {
  if (quality !== null) return <p>{getQualityLevel(quality).title}, qualité {quality} %</p>
  if (!currentStep) return null

  return (
    <>
      <p>À faire : {listSteps(steps.slice(steps.indexOf(currentStep)))}</p>
      <Link to={`/atelier/creations/${id}`}>Continuer : {STEP_NAMES[currentStep]}</Link>
    </>
  )
}

function CreationList({ workbench, unfinished, lastSale, busy, onSell }: CreationListProps) {
  const { creations, capacity, clients, coinsBeforeNextClient } = workbench

  return (
    <section className="creations">
      <h3>Mes vêtements</h3>
      <p>En cours : {unfinished} / {capacity}</p>
      {capacity === 1 && (
        <p>Avec l’étagère à tissus et le panier à bobines, tu peux en garder plusieurs en cours.</p>
      )}

      <ClientQueue clients={clients} coinsBeforeNext={coinsBeforeNextClient} />
      {lastSale?.creation.quality != null && (
        <p className="creations-sold" role="status">
          {lastSale.creation.name} : vendu {lastSale.price} sous ! « {getQualityLevel(lastSale.creation.quality).clientLine} »
        </p>
      )}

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
                {creation.price !== null && (
                  <SaleOffer
                    price={creation.price}
                    materialsValue={creation.materialsValue}
                    hasClient={clients > 0}
                    busy={busy}
                    onSell={() => onSell(creation)}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default CreationList
