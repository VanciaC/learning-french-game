import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import './UpdateNotice.css'

/** Prévient qu'une nouvelle version du jeu est prête. La page ne se recharge que si la joueuse le demande. */
function UpdateNotice() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>()
  const [isUpdating, setIsUpdating] = useState(false)
  const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW: (_url, registered) => setRegistration(registered),
  })

  // Une appli reste ouverte des jours : on cherche une nouvelle version à chaque retour dans le jeu.
  useEffect(() => {
    if (!registration) return

    function checkForUpdate() {
      if (document.visibilityState === 'visible' && navigator.onLine) registration?.update().catch(() => {})
    }

    document.addEventListener('visibilitychange', checkForUpdate)

    return () => document.removeEventListener('visibilitychange', checkForUpdate)
  }, [registration])

  /** La nouvelle version prend la main, puis la page se recharge avec elle. */
  function update() {
    setIsUpdating(true)
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
    updateServiceWorker()
  }

  if (!needRefresh) return null

  return (
    <aside className="update-notice" role="status">
      <p>Du nouveau au village ! Finis ta série avant de mettre à jour.</p>
      <button type="button" disabled={isUpdating} onClick={update}>
        {isUpdating ? 'Un instant…' : 'Mettre à jour'}
      </button>
      <button type="button" className="update-later" onClick={() => setNeedRefresh(false)}>Plus tard</button>
    </aside>
  )
}

export default UpdateNotice
