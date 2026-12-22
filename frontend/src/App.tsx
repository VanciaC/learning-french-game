import { NavLink, Route, Routes } from 'react-router'
import QuestList from './components/QuestList'
import RegisterPage from './pages/RegisterPage'

function App() {
  return (
    <main>
      <h1>L'atelier DALF 🧶</h1>
      <nav>
        <NavLink to="/">Quêtes</NavLink> · <NavLink to="/register">Inscription</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<QuestList />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<p>Page de connexion à venir</p>} />
      </Routes>
    </main>
  )
}

export default App