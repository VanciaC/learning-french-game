import ticket from '../../assets/ui/ticket.png'
import usedTicket from '../../assets/ui/ticket-used.png'
import './DailyTickets.css'

type DailyTicketsProps = {
  left: number
  total: number
}

function getText({ left, total }: DailyTicketsProps): string {
  if (total === 1) return left === 1 ? 'Un examen par jour, payé en entier' : 'Examen du jour passé'
  if (left === 0) return 'Plus de série payée aujourd’hui'
  if (left === total) return `Encore ${left} séries payées aujourd’hui`

  return left === 1 ? 'Encore 1 série, payée moitié' : `Encore ${left} séries, payées moitié`
}

/** Un ticket par série payée du jour. Un ticket utilisé devient gris. */
function DailyTickets({ left, total }: DailyTicketsProps) {
  return (
    <div className="daily-tickets">
      <span aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <img key={index} src={index < left ? ticket : usedTicket} alt="" width={40} height={26} />
        ))}
      </span>
      <p className="daily-tickets-text">{getText({ left, total })}</p>
    </div>
  )
}

export default DailyTickets
