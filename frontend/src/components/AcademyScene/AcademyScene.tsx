import type { CSSProperties } from 'react'
import { EXAM_PARTS, getPartExercises } from '../../exercises/exam'
import type { SceneProps } from '../../exercises/ExerciseGame'
import type { SeriesExercise } from '../../types/Series'
import DeskLayout from '../DeskLayout/DeskLayout'
import { getQuestions } from '../../exercises/listening'
import ExerciseDocument from '../ExerciseDocument/ExerciseDocument'
import PixelClock from '../PixelClock/PixelClock'
import './AcademyScene.css'

/** Pendant l'examen, un carreau dit seulement qu'on a répondu. Sa couleur tombe avec les notes. */
function getPane({ correct, minWords }: SeriesExercise, isOver: boolean): string {
  // L'essai attend le verdict de la joueuse : il ne passe jamais au rouge.
  if (minWords !== null) return isOver && correct ? 'academy-pane academy-essay academy-right' : 'academy-pane academy-essay'
  if (!isOver) return 'academy-pane'

  return correct ? 'academy-pane academy-right' : 'academy-pane academy-wrong'
}

/** Un vitrail par épreuve, un carreau par question. L'essai éclaire le livre, sous l'horloge. */
function AcademyScene({ exercises, current, document }: SceneProps) {
  const answered = exercises.filter(({ answer }) => answer !== null).length
  const isOver = answered === exercises.length

  const hall = (
    <div className="academy-hall" role="img" aria-label={`La salle d’examen : ${answered} réponses sur ${exercises.length || 25}`}>
      <PixelClock radius={10} className="academy-clock" />
      {EXAM_PARTS.flatMap((part, window) =>
        getPartExercises(exercises, part).map((exercise, pane) => exercise.answer !== null && (
          <span
            key={exercise.id}
            className={`${getPane(exercise, isOver)} academy-window-${window}`}
            style={{ '--column': pane % 2, '--row': Math.floor(pane / 2) } as CSSProperties}
          />
        )),
      )}
    </div>
  )

  const hint = exercises.length === 0 ? 'Les sujets sont distribués au début de l’épreuve.' : 'Pas de document pour cette question.'

  return (
    <DeskLayout wall={hall} hint={isOver && exercises.length > 0 ? 'Pose ton stylo. Tes notes sont là !' : hint}>
      {current && document && <ExerciseDocument place={current.place} document={document} questions={getQuestions(exercises, document)} isKnown={false} />}
    </DeskLayout>
  )
}

export default AcademyScene
