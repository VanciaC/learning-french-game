import { NavLink, Route, Routes } from 'react-router'
import { useAuth } from './auth/AuthContext'
import QuestList from './components/QuestList'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import RequireAuth from './auth/RequireAuth'
import Coins from './components/Coins'

function App() {
    const { user, signOut, updateCoins } = useAuth()

  return (
    <main>
      <h1>L'atelier DALF 🧶</h1>
      <nav>
        {user ? (
          <>
            <NavLink to="/">Quêtes</NavLink> · {user.email} · <Coins amount={user.coins} />{' '}
            <button type="button" onClick={signOut}>Se déconnecter</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Connexion</NavLink> · <NavLink to="/register">Inscription</NavLink>
          </>
        )}
      </nav>
      <Routes>
        <Route element={<RequireAuth />}>
          <Route path="/" element={<QuestList onCoinsChange={updateCoins} />} />
        </Route>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </main>
  )
}

export default App