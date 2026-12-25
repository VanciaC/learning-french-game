import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import VolumeSlider from './VolumeSlider'

afterEach(cleanup)

it('monte et baisse le son par paliers', () => {
  const onChange = vi.fn()
  render(<VolumeSlider volume={0.3} onChange={onChange} />)

  fireEvent.click(screen.getByRole('button', { name: 'Monter le son' }))
  fireEvent.click(screen.getByRole('button', { name: 'Baisser le son' }))

  expect(onChange.mock.calls).toEqual([[0.4], [0.2]])
})

it('se règle aussi en faisant glisser le curseur', () => {
  const onChange = vi.fn()
  render(<VolumeSlider volume={0.3} onChange={onChange} />)

  fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), { target: { value: '0.8' } })

  expect(onChange).toHaveBeenCalledWith(0.8)
})

it('ne dépasse pas le maximum', () => {
  render(<VolumeSlider volume={1} onChange={vi.fn()} />)

  expect(screen.getByRole('button', { name: 'Monter le son' })).toBeDisabled()
  expect(screen.getByText('100 %')).toBeInTheDocument()
})
