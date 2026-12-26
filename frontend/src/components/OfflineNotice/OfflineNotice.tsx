import { useSyncExternalStore } from 'react'
import './OfflineNotice.css'

function subscribe(notify: () => void) {
  window.addEventListener('online', notify)
  window.addEventListener('offline', notify)

  return () => {
    window.removeEventListener('online', notify)
    window.removeEventListener('offline', notify)
  }
}

/** Prévient quand Internet est coupé : les exercices et les sous sont gardés sur le serveur. */
function OfflineNotice() {
  const isOnline = useSyncExternalStore(subscribe, () => navigator.onLine)

  if (isOnline) return null

  return (
    <p className="offline-notice" role="status">
      Pas d’Internet. Le village t’attend, il se réveille dès que la connexion revient.
    </p>
  )
}

export default OfflineNotice
