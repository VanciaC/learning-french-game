import ConfirmButton from '../ConfirmButton/ConfirmButton'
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
  const profit = price - materialsValue

  return (
    <div className="sale-offer">
      <p>
        Matières : {materialsValue} sous{' '}
        <span className={profit < 0 ? 'sale-loss' : 'sale-gain'}>({describeProfit(profit)})</span>
      </p>

      <ConfirmButton
        label={`Vendre : ${price} sous`}
        confirmLabel="Oui, vendre"
        disabled={busy || !hasClient}
        onConfirm={onSell}
      />
    </div>
  )
}

export default SaleOffer
