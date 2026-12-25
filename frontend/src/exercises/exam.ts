import type { SeriesExercise } from '../types/Series'
import type { PlaceId } from '../village/places'

type ExamPart = {
  name: string
  places: PlaceId[]
}

/** Les quatre épreuves du DALF C1, dans l'ordre. */
export const EXAM_PARTS: ExamPart[] = [
  { name: 'Compréhension de l’oral', places: ['radio'] },
  { name: 'Compréhension des écrits', places: ['library'] },
  { name: 'Production écrite', places: ['gazette', 'mill'] },
  { name: 'Production orale', places: ['stage'] },
]

/** Au DALF C1 : chaque épreuve est sur 25, il faut 50 sur 100, et au moins 5 à chacune. */
export const PART_POINTS = 25
const PASS_MARK = 50
const PART_MINIMUM = 5

export type ExamReport = {
  marks: { name: string; mark: number }[]
  total: number
  hasPassed: boolean
}

export function getPartExercises(exercises: SeriesExercise[], { places }: ExamPart): SeriesExercise[] {
  return exercises.filter(({ place }) => places.includes(place))
}

export function gradeExam(exercises: SeriesExercise[]): ExamReport {
  const marks = EXAM_PARTS.map((part) => {
    const answers = getPartExercises(exercises, part)
    const correct = answers.filter((exercise) => exercise.correct).length

    return { name: part.name, mark: Math.round((PART_POINTS * correct) / Math.max(answers.length, 1)) }
  })
  const total = marks.reduce((sum, { mark }) => sum + mark, 0)

  return { marks, total, hasPassed: total >= PASS_MARK && marks.every(({ mark }) => mark >= PART_MINIMUM) }
}
