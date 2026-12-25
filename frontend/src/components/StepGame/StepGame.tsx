import { useState } from 'react'
import { completeStep } from '../../api/sewing'
import { useLandscape } from '../../hooks/useLandscape'
import type { GameInfo } from '../../minigames/games'
import { MAX_WITH_BIG_MISTAKE } from '../../minigames/score'
import { useSound } from '../../sound/SoundContext'
import type { Item } from '../../types/Item'
import type { Creation } from '../../types/Sewing'
import { STEP_NAMES, type SewingStep } from '../../workshop/steps'
import DifficultyMeter from '../DifficultyMeter/DifficultyMeter'
import MiniGameCanvas from '../MiniGameCanvas/MiniGameCanvas'
import RoomLayout from '../RoomLayout/RoomLayout'
import RuleList from '../RuleList/RuleList'
import './StepGame.css'

type Phase = 'ready' | 'playing' | 'finished'

type StepGameProps = {
  creation: Creation
  step: SewingStep
  info: GameInfo
  tool: Item | undefined
  isNight?: boolean
  onNext: (creation: Creation) => void
}

function getComment(score: number): string {
  if (score >= 90) return 'Digne d’une maison de couture !'
  if (score >= 70) return 'Très propre, bravo.'
  if (score >= 50) return 'Ça tient, même si ça se voit un peu.'

  return 'Aïe, il faudra cacher ça sous une broche.'
}

function StepGame({ creation, step, info, tool, isNight, onNext }: StepGameProps) {
  const { playEffect, playNotes } = useSound()
  const hasTool = tool?.owned ?? false
  const [isLandscape, setIsLandscape] = useLandscape()
  const createGame = () => info.create({ garment: creation, hasTool, playNotes })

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
    playEffect(finalScore >= 50 ? 'right' : 'wrong')
    if (!isPractice) save(finalScore)
  }

  const canPlay = phase === 'ready' || (phase === 'finished' && isPractice)

  return (
    <RoomLayout
      title={STEP_NAMES[step]}
      placeId="workshop"
      isNight={isNight}
      room={
        <MiniGameCanvas
          game={game}
          isRunning={phase === 'playing'}
          label={`Mini-jeu ${STEP_NAMES[step]}, ${creation.name}`}
          isLandscape={isLandscape}
          onLeaveLandscape={() => setIsLandscape(false)}
          onFinish={finish}
        />
      }
    >
      <p className="step-garment">{creation.name}</p>
      <DifficultyMeter garment={creation} tool={tool} />

      {phase === 'finished' && (
        <section className="step-result" aria-live="polite">
          <h3>{score} %</h3>
          <p>{getComment(score)}</p>
          {game.hasBigMistake && (
            <p className="step-mistake">Grosse erreur : {info.bigMistake}. La note est bloquée à {MAX_WITH_BIG_MISTAKE} %.</p>
          )}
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
          <button type="button" className="step-landscape" aria-pressed={isLandscape} onClick={() => setIsLandscape(!isLandscape)}>
            Téléphone couché : {isLandscape ? 'oui' : 'non'}
          </button>
        </div>
      )}

      <section className="step-rules">
        <h3 className="ribbon">Comment jouer</h3>
        <RuleList rules={[info.goal, info.controls]} />
        {info.fabricNotes && <p className="step-fabric">{info.fabricNotes[creation.fabric]}</p>}
        <p className="step-mistake">Attention : {info.bigMistake}, et ta note ne dépasse plus {MAX_WITH_BIG_MISTAKE} %.</p>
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
