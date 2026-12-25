import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import EssayEditor from './EssayEditor'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

function renderEditor() {
  const onAnswer = vi.fn()
  const { unmount } = render(<EssayEditor exerciseId={7} minWords={3} busy={false} onAnswer={onAnswer} />)

  return { onAnswer, unmount }
}

function write(value: string) {
  fireEvent.change(screen.getByRole('textbox'), { target: { value } })
}

it('compte les mots pendant qu’on écrit, puis rend la copie', () => {
  const { onAnswer } = renderEditor()
  expect(screen.getByRole('button', { name: 'Rendre ma copie' })).toBeDisabled()

  write('Il faut lire. ')
  expect(screen.getByText(/3 \/ 3 mots/)).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Rendre ma copie' }))
  expect(onAnswer).toHaveBeenCalledWith('Il faut lire.')
})

it('retrouve le brouillon après une pause, et l’oublie une fois la copie rendue', () => {
  const { unmount } = renderEditor()
  write('Un début')
  unmount()

  renderEditor()
  expect(screen.getByRole('textbox')).toHaveValue('Un début')

  fireEvent.click(screen.getByRole('button', { name: 'Rendre ma copie' }))
  expect(localStorage.getItem('essay-7')).toBeNull()
})

it('laisse rendre une copie blanche, après confirmation', () => {
  const { onAnswer } = renderEditor()

  fireEvent.click(screen.getByRole('button', { name: 'Pas d’essai aujourd’hui' }))
  expect(onAnswer).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('button', { name: 'Rendre une copie blanche' }))
  expect(onAnswer).toHaveBeenCalledWith('(copie blanche)')
})
