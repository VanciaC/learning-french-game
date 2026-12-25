import { useEffect, useEffectEvent, useState } from 'react'
import { formatTime } from '../../exercises/time'
import './Countdown.css'

type CountdownProps = {
  label: string
  seconds: number
  onEnd?: () => void
}

/** Un compte à rebours. Pour le relancer, on lui donne une nouvelle `key`. */
function Countdown({ label, seconds, onEnd }: CountdownProps) {
  const [left, setLeft] = useState(seconds)
  const end = useEffectEvent(() => onEnd?.())

  useEffect(() => {
    // On compare à l'heure : un onglet en veille ralentit les minuteurs, pas l'horloge.
    const deadline = Date.now() + seconds * 1000
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setLeft(remaining)

      if (remaining === 0) {
        clearInterval(timer)
        end()
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [seconds])

  return (
    <p className={left === 0 ? 'countdown countdown-over' : 'countdown'}>
      {label} <strong role="timer">{formatTime(left)}</strong>
    </p>
  )
}

export default Countdown
