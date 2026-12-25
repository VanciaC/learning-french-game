import { NavLink, Route, Routes } from 'react-router'
import { useAuth } from './auth/AuthContext'
import RequireAuth from './auth/RequireAuth'
import Coins from './components/Coins/Coins'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import VillagePage from './pages/VillagePage/VillagePage'
import ShopPage from './pages/ShopPage/ShopPage'
import WorkshopPage from './pages/WorkshopPage/WorkshopPage'
import SewingGamePage from './pages/SewingGamePage'
import { BRIDGE } from './exercises/bridge'
import { MARKET } from './exercises/market'
import ExercisePage from './pages/ExercisePage/ExercisePage'

function App() {
  const { user, signOut } = useAuth()

  return (
    <>
      <header className="topbar">
        <h1>L'atelier DALF</h1>
        <nav>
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
      <main>
        <Routes>
          <Route element={<RequireAuth />}>
            <Route path="/" element={<VillagePage />} />
            <Route path="/mercerie" element={<ShopPage />} />
            <Route path="/atelier" element={<WorkshopPage />} />
            <Route path="/atelier/creations/:id" element={<SewingGamePage />} />
            <Route path="/pont" element={<ExercisePage key="bridge" game={BRIDGE} />} />
            <Route path="/marche" element={<ExercisePage key="market" game={MARKET} />} />
          </Route>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </main>
    </>
  )
}

export default App
