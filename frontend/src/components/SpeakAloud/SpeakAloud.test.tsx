import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { SeriesExercise } from '../../types/Series'
import SpeakAloud from './SpeakAloud'

const EXERCISE = { sentence: 'J’___ d’abord la question du coût.' } as SeriesExercise

const turnOff = vi.fn()

class FakeRecorder {
  state = 'inactive'
  mimeType = 'audio/webm'
  ondataavailable: ((event: { data: Blob }) => void) | null = null
  onstop: (() => void) | null = null

  start() {
    this.state = 'recording'
  }

  stop() {
    this.state = 'inactive'
    this.ondataavailable?.({ data: new Blob(['son']) })
    this.onstop?.()
  }
}

function plugMicrophone(getUserMedia: () => Promise<unknown>) {
  vi.stubGlobal('MediaRecorder', FakeRecorder)
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } })
  URL.createObjectURL = () => 'blob:voix'
  URL.revokeObjectURL = () => undefined
}

afterEach(() => {
  vi.unstubAllGlobals()
  turnOff.mockClear()
})

it('records the voice, then plays it back', async () => {
  plugMicrophone(async () => ({ getTracks: () => [{ stop: turnOff }] }))
  render(<SpeakAloud exercise={EXERCISE} />)

  fireEvent.click(screen.getByRole('button', { name: 'M’enregistrer' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Arrêter' }))

  expect(await screen.findByLabelText('Ton enregistrement')).toHaveAttribute('src', 'blob:voix')
  expect(turnOff).toHaveBeenCalled()
})

it('explains what to do when the microphone is refused', async () => {
  plugMicrophone(() => Promise.reject(new Error('refusé')))
  render(<SpeakAloud exercise={EXERCISE} />)

  fireEvent.click(screen.getByRole('button', { name: 'M’enregistrer' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('n’a pas accès au micro')
})
