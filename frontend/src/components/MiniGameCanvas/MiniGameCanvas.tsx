import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import type { MiniGame, Point } from '../../minigames/MiniGame'
import { useSound } from '../../sound/SoundContext'
import './MiniGameCanvas.css'

const WIDTH = 320
const HEIGHT = 200
const LONGEST_FRAME = 0.05
const COUNTDOWN = 3

type MiniGameCanvasProps = {
  game: MiniGame
  isRunning: boolean
  label: string
  /** Sur téléphone seulement : le jeu prend tout l'écran, couché. */
  isLandscape?: boolean
  onLeaveLandscape?: () => void
  onFinish: (score: number) => void
}

function getPoint(event: MouseEvent<HTMLCanvasElement>): Point {
  const box = event.currentTarget.getBoundingClientRect()
  const right = (event.clientX - box.left) / box.width
  const down = (event.clientY - box.top) / box.height

  // Le jeu est toujours plus large que haut : sinon, c'est qu'il est couché d'un quart de tour.
  const isTurned = box.height > box.width

  return isTurned ? { x: down * WIDTH, y: (1 - right) * HEIGHT } : { x: right * WIDTH, y: down * HEIGHT }
}

function MiniGameCanvas({ game, isRunning, label, isLandscape = false, onLeaveLandscape, onFinish }: MiniGameCanvasProps) {
  const { startSong } = useSound()
  /** Un jeu de rythme compte lui-même, en musique. */
  const wholeCountdown = game.music ? 0 : COUNTDOWN
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [percent, setPercent] = useState(0)
  const [seconds, setSeconds] = useState(() => Math.ceil(game.secondsLeft))
  const [countdown, setCountdown] = useState(wholeCountdown)
  const finish = useEffectEvent(onFinish)

  const isPlaying = isRunning && countdown === 0

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    game.draw(ctx)
    if (!isRunning) return

    canvas.focus()
    const song = game.music ? startSong(game.music) : null
    let previous = performance.now()
    let heard = 0
    let wait = wholeCountdown

    /** Avec de la musique, on avance de ce qu'on a entendu : le jeu et l'air restent ensemble. */
    function getElapsed(now: number): number {
      if (song) {
        const start = heard
        heard = Math.max(heard, song.getTime())
        return heard - start
      }

      const elapsed = Math.min(LONGEST_FRAME, Math.max(0, now - previous) / 1000)
      previous = now
      return elapsed
    }

    let frame = requestAnimationFrame(function tick(now) {
      const elapsed = getElapsed(now)

      if (wait > 0) {
        wait = Math.max(0, wait - elapsed)
        setCountdown(Math.ceil(wait))
        frame = requestAnimationFrame(tick)
        return
      }

      game.update(elapsed)
      game.draw(ctx)
      setPercent(Math.round(game.progress * 100))
      setSeconds(Math.ceil(game.secondsLeft))

      if (game.score !== null) {
        setCountdown(wholeCountdown)
        finish(game.score)
        return
      }
      frame = requestAnimationFrame(tick)
    })

    return () => {
      cancelAnimationFrame(frame)
      song?.stop()
    }
  }, [game, isRunning, startSong, wholeCountdown])

  const classes = ['mini-game', isRunning && 'is-running', isRunning && isLandscape && 'is-landscape']

  return (
    <div className={classes.filter(Boolean).join(' ')}>
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        tabIndex={0}
        role="img"
        aria-label={label}
        onPointerDown={(event) => {
          if (!isPlaying) return
          event.currentTarget.setPointerCapture(event.pointerId)
          game.press(getPoint(event))
        }}
        onPointerMove={(event) => isPlaying && game.moveTo?.(getPoint(event))}
        onPointerUp={() => game.release()}
        onPointerCancel={() => game.release()}
        onKeyDown={(event) => {
          if (!isRunning) return
          if (event.key.startsWith('Arrow') || event.key === ' ') event.preventDefault()
          if (isPlaying) game.keyDown(event.key)
        }}
        onKeyUp={(event) => game.keyUp(event.key)}
      />
      {isRunning && countdown > 0 && <span className="mini-game-countdown">{countdown}</span>}
      <div className="mini-game-status">
        <progress value={percent} max={100} aria-label="Avancement" />
        <span>{seconds} s</span>
        <button type="button" className="mini-game-leave" onClick={onLeaveLandscape}>Réduire</button>
      </div>
    </div>
  )
}

export default MiniGameCanvas
