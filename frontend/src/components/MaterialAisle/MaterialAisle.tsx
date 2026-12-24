import { useState } from 'react'
import { useMaterials } from '../../hooks/useMaterials'
import { COLORS, type ColorCode } from '../../shop/colors'
import { countStock, countStored } from '../../shop/storage'
import type { Material, MaterialType } from '../../types/Material'
import Coins from '../Coins/Coins'
import ColorPicker from '../ColorPicker/ColorPicker'
import MaterialIcon from '../MaterialIcon/MaterialIcon'
import QuantityPicker from '../QuantityPicker/QuantityPicker'
import './MaterialAisle.css'

const STORED_LABELS: Record<MaterialType, string> = {
  fabric: 'Coupons rangés',
  thread: 'Bobines rangées',
  button: 'Planches de boutons rangées',
}

type MaterialAisleProps = {
  coins: number
  onCoinsChange: (coins: number) => void
}

function getObstacle(material: Material, room: number, missing: number): string | null {
  if (material.lockedBy) return `Il faut : ${material.lockedBy}`
  if (room <= 0) return 'Plus de place'
  if (missing > 0) return `Il te manque ${missing} ${missing > 1 ? 'sous' : 'sou'}`

  return null
}

function MaterialAisle({ coins, onCoinsChange }: MaterialAisleProps) {
  const { store, error, busy, change } = useMaterials(onCoinsChange)
  const [selectedCode, setSelectedCode] = useState('thread')
  const [colorCode, setColorCode] = useState<ColorCode>('sage')
  const [wanted, setWanted] = useState(1)

  const material = store?.materials.find(({ code }) => code === selectedCode)
  const color = COLORS.find(({ code }) => code === colorCode)
  if (!store || !material || !color) return error && <p role="alert">{error}</p>

  const stored = countStored(store, material.type)
  const capacity = store.capacities[material.type]
  const room = capacity - stored
  const quantity = Math.max(1, Math.min(wanted, room))
  const price = material.price * quantity
  const obstacle = getObstacle(material, room, price - coins)

  function handleSelect(code: string) {
    setSelectedCode(code)
    setWanted(1)
  }

  async function handleBuy(materialId: number) {
    await change('buy', materialId, colorCode, quantity)
    setWanted(1)
  }

  return (
    <>
      {error && <p role="alert">{error}</p>}

      <ul className="material-list">
        {store.materials.map((option) => (
          <li key={option.code}>
            <button
              type="button"
              aria-label={`${option.name}, ${option.price} sous, ${countStock(option)} en stock`}
              aria-pressed={option.code === selectedCode}
              onClick={() => handleSelect(option.code)}
            >
              <MaterialIcon code={option.code} type={option.type} color={color} />
              <span>{option.name}</span>
              {option.price}
            </button>
          </li>
        ))}
      </ul>

      <section className="material-details" aria-live="polite">
        <h3>{material.name} · {color.name}</h3>
        <p>{material.description}</p>
        <ColorPicker stock={material.stock} selectedCode={colorCode} onSelect={setColorCode} />
        <p className="material-storage">
          {STORED_LABELS[material.type]} : {stored} / {capacity}
        </p>
        <QuantityPicker quantity={quantity} max={room} onChange={setWanted} />
        <Coins amount={price} />
        <button
          type="button"
          className="main-button"
          disabled={busy || obstacle !== null}
          onClick={() => handleBuy(material.id)}
        >
          {obstacle ?? 'Acheter'}
        </button>
      </section>
    </>
  )
}

export default MaterialAisle
