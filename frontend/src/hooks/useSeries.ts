import { useEffect, useState } from 'react'
import { fetchDay } from '../api/day'
import { fetchQuests } from '../api/quests'
import { answerExercise, claimAnswer, fetchSeries, startSeries } from '../api/series'
import { useSound } from '../sound/SoundContext'
import type { Day } from '../types/Day'
import type { Quest } from '../types/Quest'
import type { SeriesProgress } from '../types/Series'
import { COURSE_CODE } from '../village/course'
import { getLastDay, rememberDay } from '../village/lastDay'
import type { PlaceId } from '../village/places'

/** Si le village ne dit pas s'il fait nuit, on joue de jour : rien d'autre n'est bloqué. */
const DAYTIME: Day = { isNight: false, placesLeft: [] }

type SeriesOptions = {
  placeId: PlaceId
  /** Montre la correction après chaque réponse, avant de passer à la suite. */
  showsCorrections: boolean
  onCoinsChange: (coins: number) => void
}

export function useSeries({ placeId, showsCorrections, onCoinsChange }: SeriesOptions) {
  const { playEffect } = useSound()
  const [quest, setQuest] = useState<Quest | null>(null)
  const [{ series, paidSeriesLeft }, setProgress] = useState<SeriesProgress>({ series: null, paidSeriesLeft: 0 })
  /** La phrase dont on lit la correction, avant de passer à la suivante. */
  const [correctedId, setCorrectedId] = useState<number | null>(null)
  /** On arrive toujours à l'accueil, même avec une série en cours. */
  const [isAtWelcome, setIsAtWelcome] = useState(true)
  const [day, setDay] = useState(() => getLastDay() ?? DAYTIME)
  const [hasNothingToDo, setHasNothingToDo] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function updateDay(next: Day) {
    rememberDay(next)
    setDay(next)
  }

  useEffect(() => {
    async function load() {
      const [quests, currentDay] = await Promise.all([fetchQuests(COURSE_CODE), fetchDay(COURSE_CODE).catch(() => getLastDay() ?? DAYTIME)])
      const found = quests.find((candidate) => candidate.place === placeId)
      if (!found) throw new Error('Aucune quête ici')

      const saved = await fetchSeries(found.id)
      // Une série finie appartient à la visite d'avant.
      setProgress(saved.series?.finished ? { ...saved, series: null } : saved)
      updateDay(currentDay)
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

    // La série en cours attendait : on la reprend où on l'avait laissée.
    if (series && !series.finished) {
      setIsAtWelcome(false)
      return
    }

    return run(async () => {
      const started = await startSeries(quest.id)

      setHasNothingToDo(started === null)
      if (!started) return

      setProgress(started)
      setIsAtWelcome(false)
    })
  }

  function answer(exerciseId: number, choice: string) {
    if (!series) return

    return run(async () => {
      const result = await answerExercise(series.id, exerciseId, choice)
      setProgress(result)
      if (showsCorrections) {
        const isCorrect = result.series.exercises.find(({ id }) => id === exerciseId)?.correct
        playEffect(isCorrect ? 'right' : 'wrong')
        setCorrectedId(exerciseId)
      }
      onCoinsChange(result.coins)
      // Cette série a peut-être fini la tournée.
      if (result.series.finished) updateDay(await fetchDay(COURSE_CODE).catch(() => day))
    })
  }

  function claim(exerciseId: number) {
    if (!series) return

    return run(async () => {
      const result = await claimAnswer(series.id, exerciseId)
      setProgress(result)
      playEffect('right')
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
    paidSeriesLeft,
    isAtWelcome,
    day,
    hasNothingToDo,
    current,
    error,
    busy,
    start,
    answer,
    claim,
    next: () => setCorrectedId(null),
  }
}
