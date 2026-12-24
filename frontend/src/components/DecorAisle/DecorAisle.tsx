import { useWorkshop } from '../../hooks/useWorkshop'
import FurnitureList from '../FurnitureList/FurnitureList'

type DecorAisleProps = {
  coins: number
  onCoinsChange: (coins: number) => void
}

/** Le rayon déco de la mercerie : la même liste que dans l'atelier. */
function DecorAisle({ coins, onCoinsChange }: DecorAisleProps) {
  const { items, error, busy, buy, move } = useWorkshop(onCoinsChange)
  const decor = items.filter(({ category }) => category === 'decor')

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <FurnitureList items={decor} coins={coins} busy={busy} onBuy={buy} onMove={move} />
    </>
  )
}

export default DecorAisle
