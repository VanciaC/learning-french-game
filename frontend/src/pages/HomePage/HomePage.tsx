import { Link } from 'react-router'
import solange from '../../assets/hosts/solange.png'
import coin from '../../assets/sou.png'
import garments from '../../assets/workshop/tab-garments.png'
import Entrance from '../../components/Entrance/Entrance'
import './HomePage.css'

const PROMISES = [
  { image: solange, title: 'Apprends', text: 'un jeu de français par lieu' },
  { image: coin, title: 'Gagne', text: 'des sous à chaque bonne réponse' },
  { image: garments, title: 'Couds', text: 'des vêtements pour tes clientes' },
]

function HomePage() {
  return (
    <Entrance isHome>
      <p className="home-tagline">Prépare le DALF C1 en tenant ton atelier de couture</p>

      <nav className="home-actions" aria-label="Entrer dans le jeu">
        <Link className="main-button" to="/login">Se connecter</Link>
        <Link className="main-button home-register" to="/register">S’inscrire</Link>
      </nav>

      <ul className="home-promises">
        {PROMISES.map(({ image, title, text }) => (
          <li key={title}>
            <img src={image} alt="" />
            <span><strong>{title}</strong>{text}</span>
          </li>
        ))}
      </ul>
    </Entrance>
  )
}

export default HomePage
