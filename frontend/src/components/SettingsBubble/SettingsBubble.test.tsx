import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/AuthContext'
import { SoundProvider } from '../../sound/SoundProvider'
import { DEFAULT_VOLUMES, loadVolumes } from '../../sound/volumes'
import SettingsBubble from './SettingsBubble'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

// jsdom n'ouvre pas les bulles : il les croit toujours cachées.
const hidden = { hidden: true }

const getMusicSlider = () => screen.getAllByRole('slider', hidden)[0]

function renderSettings(playerId: number | null = 1) {
  const user = playerId === null ? null : { id: playerId, email: 'joueuse@example.com', coins: 0, hero: null }
  const getTree = (current: typeof user) => (
    <AuthContext value={{ user: current, loading: false, signIn: vi.fn(), signOut: vi.fn(), updateCoins: vi.fn(), updateHero: vi.fn() }}>
      <SoundProvider><SettingsBubble onSignOut={vi.fn()} /></SoundProvider>
    </AuthContext>
  )
  const { rerender } = render(getTree(user))

  return { signOut: () => rerender(getTree(null)) }
}

it('garde le volume choisi d’une visite à l’autre', () => {
  renderSettings()
  fireEvent.change(getMusicSlider(), { target: { value: '0.8' } })
  cleanup()

  renderSettings()

  expect(getMusicSlider()).toHaveValue('0.8')
})

it('remet le son après une déconnexion, sans toucher au réglage de la joueuse', () => {
  const { signOut } = renderSettings(1)
  fireEvent.change(getMusicSlider(), { target: { value: '0' } })

  signOut()
  expect(getMusicSlider()).toHaveValue('0.35')
  cleanup()

  renderSettings(2)
  expect(getMusicSlider()).toHaveValue('0.35')
  cleanup()

  renderSettings(1)
  expect(getMusicSlider()).toHaveValue('0')
})

it('ignore un réglage abîmé', () => {
  localStorage.setItem('volumes-1', 'n’importe quoi')

  expect(loadVolumes(1)).toEqual(DEFAULT_VOLUMES)
})

it('coupe tout le son d’un clic', () => {
  renderSettings()

  fireEvent.click(screen.getByRole('button', { name: 'Couper tout le son', ...hidden }))

  expect(screen.getAllByRole('slider', hidden).map((slider) => (slider as HTMLInputElement).value)).toEqual(['0', '0'])
  expect(screen.getByRole('button', { name: 'Le son est coupé', ...hidden })).toBeDisabled()
})
