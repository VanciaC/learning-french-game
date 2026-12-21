import { useEffect, useState } from 'react'

function App() {
  const [message, setMessage] = useState('Chargement...')

  useEffect(() => {
    fetch('/api/hello')
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch(() => setMessage("Erreur : l'API ne répond pas"))
  }, [])

  return <h1>{message}</h1>
}

export default App