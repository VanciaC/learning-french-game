import { useState } from 'react'
import { completeStep } from '../../api/sewing'
import type { GameInfo } from '../../minigames/games'
import type { Item } from '../../types/Item'
import type { Creation } from '../../types/Sewing'
import { STEP_NAMES, type SewingStep } from '../../workshop/steps'
import MiniGameCanvas from '../MiniGameCanvas/MiniGameCanvas'
import RoomLayout from '../RoomLayout/RoomLayout'
import './StepGame.css'

type Phase = 'ready' | 'playing' | 'finished'

type StepGameProps = {
  creation: Creation
  step: SewingStep
  info: GameInfo
  tool: Item | undefined
  onNext: (creation: Creation) => void
}

function getComment(score: number): string {
  if (score >= 90) return 'Du travail de couturière !'
  if (score >= 70) return 'Très propre, bravo.'
  if (score >= 45) return 'Ça tient, même si ça se voit un peu.'

  return 'Aïe, il faudra cacher ça sous une broche.'
}

function StepGame({ creation, step, info, tool, onNext }: StepGameProps) {
  const hasTool = tool?.owned ?? false
  const createGame = () => info.create({ garment: creation, hasTool })

  const [game, setGame] = useState(createGame)
  const [phase, setPhase] = useState<Phase>('ready')
  const [isPractice, setIsPractice] = useState(false)
  const [score, setScore] = useState(0)
  const [saved, setSaved] = useState<Creation | null>(null)
  const [error, setError] = useState<string | null>(null)

  function play(practice: boolean) {
    setGame(createGame())
    setIsPractice(practice)
    setPhase('playing')
  }

  async function save(finalScore: number) {
    setError(null)

    try {
      setSaved(await completeStep(creation.id, step, finalScore))
    } catch {
      setError('Ta note n’a pas été enregistrée')
    }
  }

  function finish(finalScore: number) {
    setScore(finalScore)
    setPhase('finished')
    if (!isPractice) save(finalScore)
  }

  const canPlay = phase === 'ready' || (phase === 'finished' && isPractice)

  return (
    <RoomLayout
      title={STEP_NAMES[step]}
      placeId="workshop"
      shortcut={{ path: '/atelier?coin=couture', label: 'Retour à l’atelier' }}
      room={
        <MiniGameCanvas
          game={game}
          isRunning={phase === 'playing'}
          label={`Mini-jeu ${STEP_NAMES[step]}, ${creation.name}`}
          onFinish={finish}
        />
      }
    >
      <p className="step-garment">{creation.name}</p>

      {phase === 'finished' && (
        <section className="step-result" aria-live="polite">
          <h3>{score} %</h3>
          <p>{getComment(score)}</p>
          {isPractice && <p>C’était un essai, il ne compte pas.</p>}
          {error && <p role="alert">{error}</p>}
          {error && <button type="button" className="main-button" onClick={() => save(score)}>Réessayer</button>}
          {saved && <button type="button" className="main-button" onClick={() => onNext(saved)}>Continuer</button>}
        </section>
      )}

      {canPlay && (
        <div className="step-actions">
          <button type="button" className="main-button" onClick={() => play(false)}>C’est parti</button>
          <button type="button" className="step-practice" onClick={() => play(true)}>M’entraîner d’abord</button>
        </div>
      )}

      <section className="step-rules">
        <h3>Comment jouer</h3>
        <p>{info.goal}</p>
        <p>{info.controls}</p>
        {tool && (
          <p className="step-tool">
            {tool.name} {hasTool ? '(à toi)' : '(à la mercerie)'} : {info.toolEffect}
          </p>
        )}
      </section>
    </RoomLayout>
  )
}

export default StepGame
