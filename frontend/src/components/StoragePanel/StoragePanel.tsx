import { useState } from 'react'
import { useMaterials } from '../../hooks/useMaterials'
import { COLORS } from '../../shop/colors'
import { countStored } from '../../shop/storage'
import type { MaterialType } from '../../types/Material'
import MaterialIcon from '../MaterialIcon/MaterialIcon'
import QuantityPicker from '../QuantityPicker/QuantityPicker'
import Tabs from '../Tabs/Tabs'
import './StoragePanel.css'

const TYPES: { id: MaterialType; name: string }[] = [
  { id: 'fabric', name: 'Tissus' },
  { id: 'thread', name: 'Fil' },
  { id: 'button', name: 'Boutons' },
]

type StoragePanelProps = {
  onCoinsChange: (coins: number) => void
}

function StoragePanel({ onCoinsChange }: StoragePanelProps) {
  const { store, error, busy, change } = useMaterials(onCoinsChange)
  const [type, setType] = useState<MaterialType>('fabric')
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [wanted, setWanted] = useState(1)
  const [isDiscarding, setDiscarding] = useState(false)

  if (!store) return error && <p role="alert">{error}</p>

  const lines = store.materials
    .filter((material) => material.type === type)
    .flatMap((material) =>
      COLORS.map((color) => ({
        key: `${material.code}-${color.code}`,
        label: `${material.name} ${color.name.toLowerCase()}`,
        material,
        color,
        owned: material.stock[color.code] ?? 0,
      })),
    )
    .filter(({ owned }) => owned > 0)
  const selected = lines.find(({ key }) => key === selectedKey)
  const quantity = Math.min(wanted, selected?.owned ?? 1)

  function select(key: string | null) {
    setSelectedKey(key)
    setWanted(1)
    setDiscarding(false)
  }

  async function remove(action: 'sell' | 'discard') {
    if (!selected) return

    await change(action, selected.material.id, selected.color.code, quantity)
    setWanted(1)
    setDiscarding(false)
  }

  return (
    <>
      <Tabs
        label="Matières rangées"
        options={TYPES}
        selectedId={type}
        onSelect={(id) => {
          setType(id)
          select(null)
        }}
      />
      {error && <p role="alert">{error}</p>}
      <p>Place prise : {countStored(store, type)} / {store.capacities[type]}</p>

      {selected && (
        <section className="storage-details" aria-live="polite">
          <h3>{selected.label}</h3>
          <QuantityPicker
            quantity={quantity}
            max={selected.owned}
            onChange={(next) => {
              setWanted(next)
              setDiscarding(false)
            }}
          />
          <button type="button" className="main-button" disabled={busy} onClick={() => remove('sell')}>
            Vendre : {selected.material.resalePrice * quantity} sous
          </button>
          <button
            type="button"
            className="storage-discard"
            disabled={busy}
            onClick={() => (isDiscarding ? remove('discard') : setDiscarding(true))}
          >
            {isDiscarding ? `Confirmer : jeter ${quantity}` : 'Jeter'}
          </button>
        </section>
      )}

      {lines.length === 0 ? (
        <p>Rien ici pour l’instant. Tu peux en acheter à la mercerie.</p>
      ) : (
        <ul className="storage-list">
          {lines.map(({ key, label, material, color, owned }) => (
            <li key={key}>
              <button
                type="button"
                aria-label={`${label}, ${owned} en stock`}
                aria-pressed={key === selectedKey}
                onClick={() => select(key)}
              >
                <MaterialIcon code={material.code} type={material.type} color={color} />
                <span>{label}</span>
                × {owned}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default StoragePanel
