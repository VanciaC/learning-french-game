import { useEffect, useRef } from 'react'
import { getEmitters, type AmbienceId } from '../../ambience/ambiences'
import { PARTICLES } from '../../ambience/particles'
import './Ambience.css'

/** Douze images par seconde : assez pour vivre, et saccadé comme un vieux jeu. */
const FRAME_MS = 1000 / 12

type AmbienceProps = {
  id: AmbienceId
  isNight?: boolean
  /** La largeur du décor, en pixels du dessin. */
  width: number
}

/** De petites choses qui bougent par-dessus un décor : pétales, reflets, poussière… */
function Ambience({ id, isNight = false, width }: AmbienceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const emitters = getEmitters(id, isNight)

    function draw(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
      // Changer la taille efface aussi le dessin précédent.
      canvas.width = width
      canvas.height = Math.round((width * canvas.clientHeight) / Math.max(1, canvas.clientWidth))
      const time = performance.now() / 1000

      for (const { kind, count, area } of emitters) {
        for (let index = 0; index < count; index++) {
          for (const pixel of PARTICLES[kind]({ seed: (index + 0.37) / count, time, area })) {
            ctx.globalAlpha = pixel.opacity
            ctx.fillStyle = pixel.color
            ctx.fillRect(pixel.x, pixel.y, pixel.width, pixel.height)
          }
        }
      }
    }

    // Un onglet caché n'a pas besoin de pétales.
    const timer = setInterval(() => {
      if (!document.hidden) draw(ctx, canvas)
    }, FRAME_MS)

    return () => clearInterval(timer)
  }, [id, isNight, width])

  return <canvas ref={canvasRef} className="ambience" aria-hidden="true" />
}

export default Ambience
