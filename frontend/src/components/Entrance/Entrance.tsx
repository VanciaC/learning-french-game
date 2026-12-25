import type { ReactNode } from 'react'
import mapImage from '../../assets/village/map.png'
import { GUIDE } from '../../tutorial/guide'
import Speech from '../Speech/Speech'
import { useMusic } from '../../sound/SoundContext'
import './Entrance.css'

/** L'entrée du village, avant de se connecter : le jeu se présente, à côté du formulaire. */
function Entrance({ children }: { children: ReactNode }) {
  useMusic('village')

  return (
    <div className="entrance">
      <img className="entrance-map" src={mapImage} alt="" />

      <section className="entrance-pitch">
        <h2>Couds, apprends, passe ton DALF</h2>
        <Speech
          {...GUIDE}
          text="Bienvenue ! Ici, on prépare le DALF C1 en faisant vivre un atelier de couture. Chaque lieu du village a son jeu de français, et le français te rapporte de quoi coudre."
        />
      </section>

      {children}
    </div>
  )
}

export default Entrance
