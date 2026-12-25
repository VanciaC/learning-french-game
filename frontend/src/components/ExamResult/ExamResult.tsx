import { gradeExam, PART_POINTS } from '../../exercises/exam'
import type { SeriesExercise } from '../../types/Series'
import './ExamResult.css'

/** Le relevé de notes, comme au vrai DALF. */
function ExamResult({ exercises }: { exercises: SeriesExercise[] }) {
  const { marks, total, hasPassed } = gradeExam(exercises)

  return (
    <div className={hasPassed ? 'exam-result exam-passed' : 'exam-result'}>
      <h3>{total} / 100</h3>
      <dl>
        {marks.map(({ name, mark }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{mark} / {PART_POINTS}</dd>
          </div>
        ))}
      </dl>
      <p>{hasPassed ? 'Diplôme obtenu' : 'Diplôme non obtenu : il faut 50 sur 100, et au moins 5 à chaque épreuve.'}</p>
    </div>
  )
}

export default ExamResult
