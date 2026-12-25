import { expect, it } from 'vitest'
import type { SeriesExercise } from '../types/Series'
import type { PlaceId } from '../village/places'
import { gradeExam } from './exam'

/** Six questions par épreuve, dont les premières sont justes. */
function takeExam(...correctCounts: [number, number, number, number]): SeriesExercise[] {
  const places: PlaceId[] = ['radio', 'library', 'mill', 'stage']

  return places.flatMap((place, part) =>
    Array.from({ length: 6 }, (_, index) => ({ place, correct: index < correctCounts[part], minWords: null }) as SeriesExercise),
  )
}

it('note chaque épreuve sur 25, et l’examen sur 100', () => {
  const report = gradeExam(takeExam(6, 3, 6, 0))

  expect(report.marks.map(({ mark }) => mark)).toEqual([25, 13, 25, 0])
  expect(report.total).toBe(63)
})

it('refuse le diplôme si une épreuve est sous 5, même avec un bon total', () => {
  expect(gradeExam(takeExam(6, 6, 6, 1)).hasPassed).toBe(false)
  expect(gradeExam(takeExam(6, 6, 6, 2)).hasPassed).toBe(true)
})

it('refuse le diplôme sous 50', () => {
  expect(gradeExam(takeExam(2, 2, 2, 2)).hasPassed).toBe(false)
  expect(gradeExam(takeExam(3, 3, 3, 3)).hasPassed).toBe(true)
})

it('fait de l’essai la moitié de la production écrite', () => {
  const essay = (correct: boolean) => ({ place: 'academy', correct, minWords: 250 }) as SeriesExercise

  expect(gradeExam([...takeExam(6, 6, 6, 6), essay(false)]).marks[2].mark).toBe(13)
  expect(gradeExam([...takeExam(6, 6, 0, 6), essay(true)]).marks[2].mark).toBe(13)
  expect(gradeExam([...takeExam(6, 6, 6, 6), essay(true)]).total).toBe(100)
})
