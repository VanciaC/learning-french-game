import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import RoomLayout, { type Reading } from './RoomLayout'

afterEach(cleanup)

const getRoom = (reading: Reading | null) => (
  <RoomLayout title="La bibliothèque" placeId="library" room={<p>Le texte</p>} reading={reading}>Une question</RoomLayout>
)

const FIRST: Reading = { id: 'a', name: 'Le texte', panelName: 'Question 1' }

it('ouvre un document sur lui-même, puis reste sur les questions tant qu’il ne change pas', () => {
  const { container, rerender } = render(getRoom(FIRST))
  expect(container.firstChild).toHaveClass('room-reading-document')

  fireEvent.click(screen.getByRole('button', { name: 'Question 1' }))
  rerender(getRoom({ ...FIRST, panelName: 'Question 2' }))
  expect(container.firstChild).toHaveClass('room-reading-panel')

  rerender(getRoom({ ...FIRST, id: 'b' }))
  expect(container.firstChild).toHaveClass('room-reading-document')
})

it('n’a pas d’onglets quand il n’y a rien à lire', () => {
  render(getRoom(null))
  expect(screen.queryByRole('group', { name: 'Lire ou répondre' })).not.toBeInTheDocument()
})
