import type { CSSProperties } from 'react'
import coinIcon from '../../assets/sou.png'
import Coins from '../Coins/Coins'
import './CoinPile.css'

/** Le nombre de pièces par rangée, en partant du bas. Au-delà de 22 sous, le tas ne grandit plus. */
const ROWS = [7, 6, 5, 4]
const SPARKLES = 5

type CoinPileProps = {
  amount: number
  /** Fait pleuvoir les pièces. Sinon, le tas est déjà là. */
  animated: boolean
  sparkling: boolean
}

function getCoins(amount: number): { column: number; row: number }[] {
  let left = amount

  return ROWS.flatMap((size, row) => {
    const count = Math.min(size, left)
    left -= count

    // La colonne 0 est au milieu du tas.
    return Array.from({ length: count }, (_, index) => ({ column: index - (count - 1) / 2, row }))
  })
}

function CoinPile({ amount, animated, sparkling }: CoinPileProps) {
  const coins = getCoins(amount)
  const height = (coins.at(-1)?.row ?? 0) + 1

  return (
    <div
      className={animated ? 'coin-pile coin-pile-animated' : 'coin-pile'}
      style={{ '--rows': height, '--coins': coins.length } as CSSProperties}
    >
      <div className="coin-heap" aria-hidden="true">
        {coins.map(({ column, row }, index) => (
          <img
            key={index}
            src={coinIcon}
            alt=""
            style={{ '--column': column, '--row': row, '--order': index } as CSSProperties}
          />
        ))}
        {sparkling && Array.from({ length: SPARKLES }, (_, index) => <span key={index} className="coin-sparkle" />)}
      </div>
      <Coins amount={amount} />
    </div>
  )
}

export default CoinPile
