import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import { useRegisterSW } from 'virtual:pwa-register/react'
import UpdateNotice from './UpdateNotice'

vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: vi.fn() }))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function renderNotice(needRefresh: boolean) {
  const setNeedRefresh = vi.fn()
  const updateServiceWorker = vi.fn()
  vi.mocked(useRegisterSW).mockReturnValue({
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [false, vi.fn()],
    updateServiceWorker,
  })
  render(<UpdateNotice />)

  return { setNeedRefresh, updateServiceWorker }
}

it('se tait quand le jeu est à jour', () => {
  renderNotice(false)

  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

it('ne recharge la page que si on le demande', () => {
  const { setNeedRefresh, updateServiceWorker } = renderNotice(true)
  vi.stubGlobal('navigator', { serviceWorker: new EventTarget() })

  fireEvent.click(screen.getByRole('button', { name: 'Plus tard' }))
  expect(setNeedRefresh).toHaveBeenCalledWith(false)
  expect(updateServiceWorker).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('button', { name: 'Mettre à jour' }))
  expect(updateServiceWorker).toHaveBeenCalledOnce()
})
