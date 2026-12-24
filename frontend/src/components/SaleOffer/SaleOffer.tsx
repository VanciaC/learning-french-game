import { useState } from 'react'
import './SaleOffer.css'

type SaleOfferProps = {
  price: number
  materialsValue: number
  hasClient: boolean
  busy: boolean
  onSell: () => void
}

function describeProfit(profit: number): string {
  if (profit > 0) return `+${profit} sous`
  if (profit < 0) return `−${-profit} sous, à perte`

  return 'ni gain ni perte'
}

/** Une vente est définitive : on demande une confirmation avant. */
function SaleOffer({ price, materialsValue, hasClient, busy, onSell }: SaleOfferProps) {
  const [isConfirming, setConfirming] = useState(false)
  const profit = price - materialsValue

  return (
    <div className="sale-offer">
      <p>
        Matières : {materialsValue} sous{' '}
        <span className={profit < 0 ? 'sale-loss' : 'sale-gain'}>({describeProfit(profit)})</span>
      </p>

      {isConfirming ? (
        <div className="sale-choice">
          <button type="button" className="sale-button" disabled={busy || !hasClient} onClick={onSell}>
            Oui, vendre
          </button>
          <button type="button" className="sale-keep" onClick={() => setConfirming(false)}>
            Garder
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="sale-button"
          disabled={busy || !hasClient}
          onClick={() => setConfirming(true)}
        >
          Vendre : {price} sous
        </button>
      )}
    </div>
  )
}

export default SaleOffer
