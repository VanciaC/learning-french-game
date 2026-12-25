import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { SoundProvider } from '../../sound/SoundProvider'
import { loadVolumes } from '../../sound/volumes'
import SettingsBubble from './SettingsBubble'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

// jsdom n'ouvre pas les bulles : il les croit toujours cachées.
const hidden = { hidden: true }

const getMusicSlider = () => screen.getAllByRole('slider', hidden)[0]

function renderSettings() {
  render(<SoundProvider><SettingsBubble onSignOut={vi.fn()} /></SoundProvider>)
}

it('garde le volume choisi d’une visite à l’autre', () => {
  renderSettings()
  fireEvent.change(getMusicSlider(), { target: { value: '0.8' } })
  cleanup()

  renderSettings()

  expect(getMusicSlider()).toHaveValue('0.8')
})

it('ignore un réglage abîmé', () => {
  localStorage.setItem('volumes', 'n’importe quoi')

  expect(loadVolumes()).toEqual({ music: 0.35, effects: 0.5 })
})

it('coupe tout le son d’un clic', () => {
  renderSettings()

  fireEvent.click(screen.getByRole('button', { name: 'Couper tout le son', ...hidden }))

  expect(screen.getAllByRole('slider', hidden).map((slider) => (slider as HTMLInputElement).value)).toEqual(['0', '0'])
  expect(screen.getByRole('button', { name: 'Le son est coupé', ...hidden })).toBeDisabled()
})
