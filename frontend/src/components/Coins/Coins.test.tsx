import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it } from 'vitest'
import Coins from './Coins'

afterEach(cleanup)

it.each([
  [0, '0 sou'],
  [1, '1 sou'],
  [2, '2 sous'],
])('accorde le mot sou pour %i', (amount, text) => {
  render(<Coins amount={amount} />)

  expect(screen.getByText(text)).toBeInTheDocument()
})