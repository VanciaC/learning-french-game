import coinIcon from '../../assets/sou.png'
import './Coins.css'

function Coins({ amount }: { amount: number }) {
  return (
    <span className="coins">
      <img src={coinIcon} alt="" width={16} height={16} />
      {amount} <span className="coins-unit">{amount > 1 ? 'sous' : 'sou'}</span>
    </span>
  )
}

export default Coins
