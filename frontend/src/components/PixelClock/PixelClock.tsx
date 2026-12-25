import { useEffect, useState } from 'react'
import { getHandPixels, type Hand } from '../../village/clock'
import './PixelClock.css'

const REFRESH_MS = 10_000
const HANDS: Hand[] = ['minute', 'hour']

type PixelClockProps = {
  /** Le rayon du cadran, en pixels du dessin. */
  radius: number
  className: string
}

/** Les aiguilles d'une horloge déjà dessinée dans le décor. Elles suivent l'heure de l'ordinateur. */
function PixelClock({ radius, className }: PixelClockProps) {
  const [time, setTime] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), REFRESH_MS)
    return () => clearInterval(timer)
  }, [])

  const size = radius * 2 + 1

  return (
    <svg className={`pixel-clock ${className}`} viewBox={`${-radius} ${-radius} ${size} ${size}`} aria-hidden="true">
      {HANDS.map((hand) => (
        <g key={hand} className={`pixel-clock-${hand}`}>
          {getHandPixels(hand, time, radius).map(({ x, y }, index) => (
            <rect key={index} x={x} y={y} width={1} height={1} />
          ))}
        </g>
      ))}
    </svg>
  )
}

export default PixelClock
