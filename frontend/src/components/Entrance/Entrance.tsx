import type { ReactNode } from 'react'
import dayImage from '../../assets/home/day.png'
import logo from '../../assets/home/logo.png'
import nightImage from '../../assets/home/night.png'
import { useMusic } from '../../sound/SoundContext'
import './Entrance.css'

const SUNRISE = 7
const SUNSET = 20

type EntranceProps = {
  /** L'accueil montre le logo en grand. Au-dessus d'un formulaire, il se fait plus petit. */
  isHome?: boolean
  children: ReactNode
}

/** L'entrée du village, avant de se connecter. Le soir, le village est déjà éclairé. */
function Entrance({ isHome = false, children }: EntranceProps) {
  const hour = new Date().getHours()
  const isDark = hour < SUNRISE || hour >= SUNSET

  useMusic(isDark ? 'night' : 'village')

  return (
    <div className={isHome ? 'entrance entrance-home' : 'entrance'}>
      <img className="entrance-map" src={isDark ? nightImage : dayImage} alt="" />
      <h1><img src={logo} alt="De fil en mots" /></h1>
      {children}
    </div>
  )
}

export default Entrance
