import './ClientQueue.css'

/** Au-delà, la file ne tiendrait plus sur une ligne. */
const MAX_VISIBLE = 6

/** Le nombre de portraits dans clients.png. */
const PORTRAITS = 4

type ClientQueueProps = {
  clients: number
  coinsBeforeNext: number
}

function ClientQueue({ clients, coinsBeforeNext }: ClientQueueProps) {
  return (
    <div className="client-queue">
      {clients > 0 && (
        <div className="client-faces" aria-hidden="true">
          {Array.from({ length: Math.min(clients, MAX_VISIBLE) }, (_, index) => (
            <span key={index} className={`client-face client-face-${index % PORTRAITS}`} />
          ))}
        </div>
      )}
      <p>
        {clients === 0 && 'Pas de cliente pour l’instant.'}
        {clients === 1 && 'Une cliente attend.'}
        {clients > 1 && `${clients} clientes attendent.`}
        {' '}La prochaine viendra quand tu auras gagné {coinsBeforeNext} {coinsBeforeNext > 1 ? 'sous' : 'sou'} de plus en français.
      </p>
    </div>
  )
}

export default ClientQueue
