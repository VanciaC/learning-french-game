import { Link } from 'react-router'
import type { Day } from '../../types/Day'
import { getPlace } from '../../village/places'
import './NightNotice.css'

/** Ce qu'il manque avant l'entraînement de nuit, avec un chemin direct vers chaque lieu. */
function NightNotice({ day }: { day: Day }) {
  const { placesLeft } = day

  return (
    <section className="night-notice">
      <h3>L’entraînement de nuit</h3>
      {placesLeft.length > 0 ? (
        <>
          <p>Une série dans chaque lieu de la tournée, et tu pourras laisser tomber la nuit. Tous rouvriront alors pour t’entraîner sans limite. Il te reste&nbsp;:</p>
          <ul>
            {placesLeft.map((id) => (
              <li key={id}><Link to={getPlace(id).path!}>{getPlace(id).name}</Link></li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p>Ta tournée est finie&nbsp;! Au village, tu peux laisser tomber la nuit et t’entraîner partout, sans limite.</p>
          <Link className="night-notice-village" to="/">Retourner au village</Link>
        </>
      )}
    </section>
  )
}

export default NightNotice
