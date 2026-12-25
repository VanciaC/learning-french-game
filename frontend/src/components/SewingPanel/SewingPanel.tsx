import { useState } from 'react'
import { useSewing } from '../../hooks/useSewing'
import type { Garment, Pattern } from '../../types/Sewing'
import { countSpools, getNeeds, getObstacle, hasButtons } from '../../workshop/needs'
import { getPurchase } from '../../workshop/purchase'
import { listSteps } from '../../workshop/steps'
import ColorPicker from '../ColorPicker/ColorPicker'
import PatternPicker from '../PatternPicker/PatternPicker'
import Tabs from '../Tabs/Tabs'
import './SewingPanel.css'

type Part = 'color' | 'accentColor' | 'threadColor' | 'buttonColor'

const PARTS: { id: Part; name: string }[] = [
  { id: 'color', name: 'Tissu' },
  { id: 'accentColor', name: '2e couleur' },
  { id: 'threadColor', name: 'Fil' },
  { id: 'buttonColor', name: 'Boutons' },
]

type SewingPanelProps = {
  garment: Garment
  coins: number
  /** L'établi est plein : il faut finir ou abandonner un vêtement. */
  isBenchFull: boolean
  /** La nuit, la mercerie ne vend rien. */
  isShopClosed: boolean
  onCoinsChange: (coins: number) => void
  onChange: (garment: Garment) => void
  onStart: (creationId: number) => void
  onOpenGarments: () => void
}

function SewingPanel({ garment, coins, isBenchFull, isShopClosed, onCoinsChange, onChange, onStart, onOpenGarments }: SewingPanelProps) {
  const { patterns, store, error, busy, start, buyMissing } = useSewing({ onCoinsChange, onStart })
  const [selectedPart, setPart] = useState<Part>('color')

  const materials = store?.materials ?? []
  const fabrics = materials.filter(({ type }) => type === 'fabric')
  const pattern = patterns.find(({ code }) => code === garment.pattern)
  const fabric = fabrics.find(({ code }) => code === garment.fabric)
  const thread = materials.find(({ type }) => type === 'thread')
  const buttons = materials.find(({ type }) => type === 'button')
  if (!store || !pattern || !fabric || !thread || !buttons) return error && <p role="alert">{error}</p>

  const supplies = { fabric, thread, buttons }
  const needs = getNeeds(garment, pattern, supplies)
  const sameColors = garment.color === garment.accentColor
  const purchase = pattern.lockedBy || sameColors ? null : getPurchase(needs, store, coins)
  const purchaseObstacle = isShopClosed ? 'Mercerie fermée la nuit' : purchase?.obstacle
  const obstacle = isBenchFull ? 'Finis d’abord un vêtement' : getObstacle(garment, pattern, needs)
  const findObstacle = (candidate: Pattern) =>
    getObstacle(garment, candidate, getNeeds(garment, candidate, supplies))

  const parts = PARTS.filter(({ id }) => id !== 'buttonColor' || hasButtons(pattern))
  const part = parts.some(({ id }) => id === selectedPart) ? selectedPart : 'color'
  const { stock, needed } = {
    color: { stock: fabric.stock, needed: 1 },
    accentColor: { stock: fabric.stock, needed: 1 },
    threadColor: { stock: thread.stock, needed: countSpools(pattern, fabric) },
    buttonColor: { stock: buttons.stock, needed: pattern.buttons },
  }[part]

  return (
    <>
      <PatternPicker
        patterns={patterns}
        garment={garment}
        findObstacle={findObstacle}
        onSelect={(code) => onChange({ ...garment, pattern: code })}
      />

      <section className="sewing-details">
        <h3>{pattern.name}</h3>
        <p>{listSteps(pattern.steps)}</p>
        {hasButtons(pattern) && <p className="sewing-buttons">À coudre : {pattern.buttons} boutons</p>}

        <ul className="sewing-needs" aria-label="Matières nécessaires">
          {needs.map(({ label, owned, needed }) => (
            <li key={label} className={owned < needed ? 'sewing-missing' : undefined}>
              <span>{label}</span>
              <span>{owned} / {needed}</span>
            </li>
          ))}
        </ul>

        {purchase && (
          <button
            type="button"
            className="sewing-supply"
            disabled={busy || purchaseObstacle != null}
            onClick={() => buyMissing(pattern.id, fabric.id, garment)}
          >
            <span>{purchaseObstacle ?? 'Acheter ce qu’il manque'}</span>
            <span>{purchase.cost} sous</span>
          </button>
        )}

        <Tabs
          label="Matière"
          options={fabrics.map(({ code, name }) => ({ id: code, name }))}
          selectedId={garment.fabric}
          onSelect={(code) => onChange({ ...garment, fabric: code })}
        />
        <Tabs label="Partie à colorer" options={parts} selectedId={part} onSelect={setPart} />
        <ColorPicker
          stock={stock}
          selectedCode={garment[part]}
          needed={needed}
          onSelect={(code) => onChange({ ...garment, [part]: code })}
        />
        {part === 'accentColor' && (
          <button
            type="button"
            className="sewing-plain"
            disabled={garment.accentColor === null}
            onClick={() => onChange({ ...garment, accentColor: null })}
          >
            Une seule couleur
          </button>
        )}

        <button
          type="button"
          className="main-button"
          disabled={busy || obstacle !== null}
          onClick={() => start(pattern.id, fabric.id, garment)}
        >
          {obstacle ?? 'Commencer'}
        </button>
        {isBenchFull && (
          <button type="button" className="sewing-plain" onClick={onOpenGarments}>Voir mes vêtements en cours</button>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </>
  )
}

export default SewingPanel
