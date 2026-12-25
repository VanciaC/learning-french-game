import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { useState } from 'react'
import { afterEach, expect, it } from 'vitest'
import NewPassword from './NewPassword'

function Form() {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')

  return (
    <NewPassword
      label="Mot de passe"
      password={password}
      confirmation={confirmation}
      onPasswordChange={setPassword}
      onConfirmationChange={setConfirmation}
    />
  )
}

afterEach(cleanup)

it('dit tout de suite si les deux mots de passe sont différents, puis identiques', () => {
  render(<Form />)

  fireEvent.change(screen.getByLabelText(/^Mot de passe/), { target: { value: 'motdepasse123' } })
  fireEvent.change(screen.getByLabelText('Confirme ton mot de passe'), { target: { value: 'motdepasse12' } })
  expect(screen.getByText('Les deux mots de passe sont différents.')).toBeInTheDocument()

  fireEvent.change(screen.getByLabelText('Confirme ton mot de passe'), { target: { value: 'motdepasse123' } })
  expect(screen.getByText('✓ Les deux sont identiques.')).toBeInTheDocument()
})

it('montre et cache un mot de passe', () => {
  render(<Form />)
  const field = screen.getByLabelText(/^Mot de passe/)
  expect(field).toHaveAttribute('type', 'password')

  fireEvent.click(screen.getByRole('button', { name: /^Voir : Mot de passe/ }))
  expect(field).toHaveAttribute('type', 'text')

  fireEvent.click(screen.getByRole('button', { name: /^Cacher : Mot de passe/ }))
  expect(field).toHaveAttribute('type', 'password')
})
