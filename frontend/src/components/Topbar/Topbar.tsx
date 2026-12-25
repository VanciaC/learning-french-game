import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import { useSound } from '../../sound/SoundContext'
import { getExits } from '../../village/exits'
import Coins from '../Coins/Coins'
import HeroDialog from '../HeroDialog/HeroDialog'
import SettingsBubble from '../SettingsBubble/SettingsBubble'
import './Topbar.css'

/** La barre du haut. Dans un lieu, elle porte aussi les sorties : on les trouve toujours au même endroit. */
function Topbar() {
  const { user, signOut, updateHero } = useAuth()
  const [isEditingHero, setIsEditingHero] = useState(false)
  const { pathname } = useLocation()
  const { playEffect } = useSound()
  const coins = user?.coins
  const previousCoins = useRef(coins)

  // Toutes les pages passent par ici quand les sous changent : un seul endroit pour les faire tinter.
  useEffect(() => {
    const before = previousCoins.current
    previousCoins.current = coins
    if (before === undefined || coins === undefined || coins === before) return

    playEffect(coins > before ? 'coins' : 'buy')
  }, [coins, playEffect])

  const exits = user ? getExits(pathname) : []

  return (
    <>
      <header className={exits.length > 0 ? 'topbar topbar-inside' : 'topbar'}>
        <h1>L’atelier DALF</h1>
        {exits.length > 0 && (
          <nav className="topbar-exits" aria-label="Sortie">
            {exits.map(({ path, label, from }) => (
              <Link key={path} to={path} state={from && { from }} aria-label={from ? 'Retour au village' : `Aller : ${label}`}>
                {label}
              </Link>
            ))}
          </nav>
        )}
        <nav aria-label="Compte">
          {user ? (
            <>
              <Coins amount={user.coins} />
              <SettingsBubble onSignOut={signOut} onEditHero={user.hero ? () => setIsEditingHero(true) : undefined} />
              <button type="button" className="topbar-signout" onClick={signOut}>Déconnexion</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Connexion</NavLink>
              <NavLink to="/register">Inscription</NavLink>
            </>
          )}
        </nav>
      </header>

      {isEditingHero && user?.hero && (
        <HeroDialog hero={user.hero} onSave={updateHero} onClose={() => setIsEditingHero(false)} />
      )}
    </>
  )
}

export default Topbar
