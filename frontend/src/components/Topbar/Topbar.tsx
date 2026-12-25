import { Link, NavLink, useLocation } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import { getExits } from '../../village/exits'
import Coins from '../Coins/Coins'
import './Topbar.css'

/** La barre du haut. Dans un lieu, elle porte aussi les sorties : on les trouve toujours au même endroit. */
function Topbar() {
  const { user, signOut } = useAuth()
  const { pathname } = useLocation()
  const exits = user ? getExits(pathname) : []

  return (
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
            <button type="button" onClick={signOut}>Déconnexion</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Connexion</NavLink>
            <NavLink to="/register">Inscription</NavLink>
          </>
        )}
      </nav>
    </header>
  )
}

export default Topbar
