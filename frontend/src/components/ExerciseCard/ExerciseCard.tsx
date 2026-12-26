import type { ReactNode } from 'react'
import { getLearnedWord } from '../../exercises/learnedWord'
import { parseSentence } from '../../exercises/sentence'
import type { SeriesExercise } from '../../types/Series'
import { getPlace } from '../../village/places'
import ChoiceList from '../ChoiceList/ChoiceList'
import ClaimButton from '../ClaimButton/ClaimButton'
import EssayEditor from '../EssayEditor/EssayEditor'
import Explanation from '../Explanation/Explanation'
import IdeaList from '../IdeaList/IdeaList'
import KeepWordButton from '../KeepWordButton/KeepWordButton'
import OpenAnswer from '../OpenAnswer/OpenAnswer'
import './ExerciseCard.css'

type ExerciseCardProps = {
  exercise: SeriesExercise
  position: number
  total: number
  isSpoken: boolean
  /** La série mélange plusieurs lieux : on dit d'où vient la question. */
  showsPlace: boolean
  busy: boolean
  onAnswer: (choice: string) => void
  onClaim: () => void
  onNext: () => void
  /** Ce que le lieu propose après la correction. */
  practice?: ReactNode
}

function getVerdict({ correct, ideas, solution }: SeriesExercise): string {
  if (correct) return 'Bien vu !'

  return ideas ? 'Il manque quelque chose' : `C’était « ${solution} »`
}

function ExerciseCard({ exercise, position, total, isSpoken, showsPlace, busy, onAnswer, onClaim, onNext, practice }: ExerciseCardProps) {
  const { ideasNeeded, ideas, minWords } = exercise
  const isAnswered = exercise.answer !== null
  const learned = isAnswered ? getLearnedWord(exercise) : null
  const { before, expression, hasGap, after } = parseSentence(exercise.sentence)

  return (
    <section className="exercise" data-unanswered={isAnswered ? undefined : true}>
      <p className="exercise-position">
        Question {position} sur {total}
        {showsPlace && ` · ${getPlace(exercise.place).name}`}
      </p>

      <p className={isSpoken ? 'exercise-sentence exercise-spoken' : 'exercise-sentence'}>
        {before}
        {expression && <strong>{expression}</strong>}
        {hasGap && isAnswered && <strong>{exercise.solution}</strong>}
        {hasGap && !isAnswered && <span className="exercise-gap" role="img" aria-label="mot à trouver" />}
        {after}
      </p>

      {expression && <p>Que veut dire l’expression soulignée ?</p>}

      {minWords !== null && !isAnswered && (
        <EssayEditor key={exercise.id} exerciseId={exercise.id} minWords={minWords} busy={busy} onAnswer={onAnswer} />
      )}
      {ideasNeeded !== null && minWords === null && !isAnswered && <OpenAnswer key={exercise.id} ideasNeeded={ideasNeeded} busy={busy} onAnswer={onAnswer} />}
      {ideasNeeded === null && (
        <ChoiceList exercise={exercise} isCompact={hasGap} disabled={busy || isAnswered} onAnswer={onAnswer} />
      )}

      <div aria-live="polite">
        {isAnswered && (
          <div className="exercise-correction">
            <h3>{getVerdict(exercise)}</h3>
            {ideasNeeded !== null && ideas && (
              <>
                <p className="exercise-written">{exercise.answer}</p>
                <IdeaList ideas={ideas} needed={ideasNeeded} />
                {!exercise.correct && <ClaimButton busy={busy} onClaim={onClaim} />}
                <p>Une réponse possible : « {exercise.solution} »</p>
              </>
            )}
            <Explanation exercise={exercise} />
            {learned && <KeepWordButton {...learned} />}
            {practice}
            <button type="button" className="main-button" onClick={onNext}>
              {position === total ? 'Voir le résultat' : 'Question suivante'}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default ExerciseCard
