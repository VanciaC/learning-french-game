import ticket from '../../assets/ui/ticket.png'
import usedTicket from '../../assets/ui/ticket-used.png'
import './DailyTickets.css'

/** Le même nombre que PAID_SERIES_PER_DAY, dans SeriesAllowance côté Symfony. */
const TICKETS = 3

function getText(left: number): string {
  if (left === 0) return 'Plus de série payée aujourd’hui'

  if (left === TICKETS) return `Encore ${left} séries payées aujourd’hui`

  return left === 1 ? 'Encore 1 série, payée moitié' : `Encore ${left} séries, payées moitié`
}

/** Un ticket par série payée du jour. Un ticket utilisé devient gris. */
function DailyTickets({ left }: { left: number }) {
  return (
    <div className="daily-tickets">
      <span aria-hidden="true">
        {Array.from({ length: TICKETS }, (_, index) => (
          <img key={index} src={index < left ? ticket : usedTicket} alt="" width={40} height={26} />
        ))}
      </span>
      {getText(left)}
    </div>
  )
}

export default DailyTickets
