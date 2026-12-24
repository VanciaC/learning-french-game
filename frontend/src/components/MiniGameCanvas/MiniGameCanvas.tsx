import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import type { MiniGame, Point } from '../../minigames/MiniGame'
import './MiniGameCanvas.css'

const WIDTH = 320
const HEIGHT = 200
const LONGEST_FRAME = 0.05
const COUNTDOWN = 3

type MiniGameCanvasProps = {
  game: MiniGame
  isRunning: boolean
  label: string
  onFinish: (score: number) => void
}

function getPoint(event: MouseEvent<HTMLCanvasElement>): Point {
  const box = event.currentTarget.getBoundingClientRect()

  return {
    x: ((event.clientX - box.left) / box.width) * WIDTH,
    y: ((event.clientY - box.top) / box.height) * HEIGHT,
  }
}

function MiniGameCanvas({ game, isRunning, label, onFinish }: MiniGameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [percent, setPercent] = useState(0)
  const [seconds, setSeconds] = useState(() => Math.ceil(game.secondsLeft))
  const [countdown, setCountdown] = useState(COUNTDOWN)
  const finish = useEffectEvent(onFinish)

  const isPlaying = isRunning && countdown === 0

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    game.draw(ctx)
    if (!isRunning) return

    canvas.focus()
    let previous = performance.now()
    let wait = COUNTDOWN
    let frame = requestAnimationFrame(function tick(now) {
      const elapsed = Math.min(LONGEST_FRAME, Math.max(0, now - previous) / 1000)
      previous = now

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
        setCountdown(COUNTDOWN)
        finish(game.score)
        return
      }
      frame = requestAnimationFrame(tick)
    })

    return () => cancelAnimationFrame(frame)
  }, [game, isRunning])

  return (
    <div className={isRunning ? 'mini-game is-running' : 'mini-game'}>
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
      </div>
    </div>
  )
}

export default MiniGameCanvas
