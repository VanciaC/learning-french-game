import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeAll, expect, it } from 'vitest'
import { LESSONS } from '../../lessons/lessons'
import LessonsPage from './LessonsPage'

beforeAll(() => {
  // jsdom ne sait pas faire défiler.
  Element.prototype.scrollIntoView = () => undefined
})

it('opens a lesson, with its sources and a place to practise', () => {
  render(<MemoryRouter><LessonsPage /></MemoryRouter>)

  fireEvent.click(screen.getByRole('button', { name: /Réussir la synthèse/ }))

  expect(screen.getByRole('heading', { name: 'Réussir la synthèse' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Manuel du candidat/ })).toHaveAttribute('target', '_blank')
  expect(screen.getByRole('link', { name: /S’exercer/ })).toHaveAttribute('href', '/gazette')
})

it('always says where a lesson comes from', () => {
  for (const { sources } of LESSONS) expect(sources.length).toBeGreaterThan(0)
})
