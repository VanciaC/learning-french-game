import { useEffect, useState } from 'react'
import { fetchQuests } from '../api/quests'
import { answerExercise, fetchSeries, startSeries } from '../api/series'
import type { Quest } from '../types/Quest'
import type { SeriesProgress } from '../types/Series'
import { COURSE_CODE } from '../village/course'
import type { PlaceId } from '../village/places'

type SeriesOptions = {
  placeId: PlaceId
  /** Montre la correction après chaque réponse, avant de passer à la suite. */
  showsCorrections: boolean
  onCoinsChange: (coins: number) => void
}

export function useSeries({ placeId, showsCorrections, onCoinsChange }: SeriesOptions) {
  const [quest, setQuest] = useState<Quest | null>(null)
  const [{ series, paidReviewsLeft }, setProgress] = useState<SeriesProgress>({ series: null, paidReviewsLeft: 0 })
  /** La phrase dont on lit la correction, avant de passer à la suivante. */
  const [correctedId, setCorrectedId] = useState<number | null>(null)
  /** Vrai si on a répondu depuis l'ouverture de la page : on ne refête pas une série déjà finie en revenant. */
  const [hasPlayed, setHasPlayed] = useState(false)
  const [hasNothingToDo, setHasNothingToDo] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    async function load() {
      const quests = await fetchQuests(COURSE_CODE)
      const found = quests.find((candidate) => candidate.place === placeId)
      if (!found) throw new Error('Aucune quête ici')

      setProgress(await fetchSeries(found.id))
      setQuest(found)
    }

    load().catch(() => setError('Impossible de charger les exercices'))
  }, [placeId])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)

    try {
      await action()
    } catch {
      setError('Ça n’a pas marché, réessaie')
    } finally {
      setBusy(false)
    }
  }

  function start() {
    if (!quest) return

    return run(async () => {
      const started = await startSeries(quest.id)

      setHasNothingToDo(started === null)
      if (started) setProgress(started)
    })
  }

  function answer(exerciseId: number, choice: string) {
    if (!series) return

    return run(async () => {
      const result = await answerExercise(series.id, exerciseId, choice)
      setProgress(result)
      if (showsCorrections) setCorrectedId(exerciseId)
      setHasPlayed(true)
      onCoinsChange(result.coins)
    })
  }

  const current =
    series?.exercises.find(({ id }) => id === correctedId) ??
    series?.exercises.find((exercise) => exercise.answer === null) ??
    null

  return {
    quest,
    series,
    paidReviewsLeft,
    hasPlayed,
    hasNothingToDo,
    current,
    error,
    busy,
    start,
    answer,
    next: () => setCorrectedId(null),
  }
}
