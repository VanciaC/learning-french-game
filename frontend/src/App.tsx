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
import { GAMES } from './exercises/games'
import ExercisePage from './pages/ExercisePage/ExercisePage'
import { getPlace } from './village/places'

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
            {GAMES.map((game) => (
              <Route
                key={game.placeId}
                path={getPlace(game.placeId).path}
                element={<ExercisePage key={game.placeId} game={game} />}
              />
            ))}
          </Route>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </main>
    </>
  )
}

export default App
