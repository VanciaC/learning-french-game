import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import type { Sale } from '../../hooks/useGarments'
import type { Creation, CreationStore } from '../../types/Sewing'
import { getQualityLevel } from '../../workshop/quality'
import { listSteps, STEP_NAMES } from '../../workshop/steps'
import ClientQueue from '../ClientQueue/ClientQueue'
import ConfirmButton from '../ConfirmButton/ConfirmButton'
import GarmentPreview from '../GarmentPreview/GarmentPreview'
import SaleOffer from '../SaleOffer/SaleOffer'
import './GarmentsPanel.css'

type GarmentsPanelProps = {
  workbench: CreationStore
  lastSale: Sale | null
  selectedId: number | null
  isNight: boolean
  busy: boolean
  onSell: (creation: Creation) => void
  onAbandon: (creation: Creation) => void
  onSew: () => void
}

type GarmentCardProps = Pick<GarmentsPanelProps, 'busy' | 'onSell' | 'onAbandon'> & {
  creation: Creation
  isSelected: boolean
  hasClient: boolean
}

function GarmentCard({ creation, isSelected, hasClient, busy, onSell, onAbandon }: GarmentCardProps) {
  const card = useRef<HTMLLIElement>(null)
  const { id, name, steps, scores, currentStep, quality, price, materialsValue } = creation

  // On a touché le vêtement dans la penderie : sa fiche doit se voir.
  useEffect(() => {
    if (isSelected) card.current?.scrollIntoView?.({ block: 'nearest' })
  }, [isSelected])

  return (
    <li ref={card} className={isSelected ? 'garment-card garment-selected' : 'garment-card'}>
      <GarmentPreview creation={creation} />
      <div>
        <h4>{name}</h4>
        {quality !== null && <p>{getQualityLevel(quality).title}, qualité {quality} %</p>}
        {price !== null && (
          <SaleOffer price={price} materialsValue={materialsValue} hasClient={hasClient} busy={busy} onSell={() => onSell(creation)} />
        )}
        {currentStep && (
          <>
            <progress value={scores.length} max={steps.length} aria-label={`Avancement : ${name}`} />
            <p>À faire : {listSteps(steps.slice(scores.length))}</p>
            <div className="garment-actions">
              <Link to={`/atelier/creations/${id}`}>Continuer : {STEP_NAMES[currentStep]}</Link>
              <ConfirmButton
                label="Abandonner"
                confirmLabel="Oui, le jeter"
                warning={`Le tissu est déjà coupé : tes matières (${materialsValue} sous) seront perdues.`}
                isQuiet
                disabled={busy}
                onConfirm={() => onAbandon(creation)}
              />
            </div>
          </>
        )}
      </div>
    </li>
  )
}

function GarmentsPanel({ workbench, lastSale, selectedId, isNight, busy, onSell, onAbandon, onSew }: GarmentsPanelProps) {
  const { creations, capacity, clients, coinsBeforeNextClient } = workbench
  const started = creations.filter(({ currentStep }) => currentStep !== null)
  const finished = creations.filter(({ currentStep }) => currentStep === null)

  const toCard = (creation: Creation) => (
    <GarmentCard
      key={creation.id}
      creation={creation}
      isSelected={creation.id === selectedId}
      hasClient={clients > 0}
      busy={busy}
      onSell={onSell}
      onAbandon={onAbandon}
    />
  )

  return (
    <section className="creations">
      <ClientQueue clients={clients} coinsBeforeNext={coinsBeforeNextClient} isNight={isNight} />
      {lastSale?.creation.quality != null && (
        <p className="creations-sold" role="status">
          {lastSale.creation.name} : vendu {lastSale.price} sous ! « {getQualityLevel(lastSale.creation.quality).clientLine} »
        </p>
      )}

      {creations.length === 0 && (
        <>
          <p>Ta penderie est vide pour l’instant.</p>
          <button type="button" className="main-button" onClick={onSew}>Coudre un vêtement</button>
        </>
      )}

      {started.length > 0 && (
        <>
          <h3>Sur l’établi <small>{started.length} / {capacity}</small></h3>
          <ul>{started.map(toCard)}</ul>
          {capacity === 1 && <p>Avec l’étagère à tissus et le panier à bobines, tu peux en garder plusieurs en cours.</p>}
        </>
      )}

      {finished.length > 0 && (
        <>
          <h3>Dans la penderie</h3>
          <ul>{finished.map(toCard)}</ul>
        </>
      )}
    </section>
  )
}

export default GarmentsPanel
