import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import CoinPile from './CoinPile'

afterEach(cleanup)

it.each([
  [0, 0],
  [3, 3],
  [20, 20],
  [100, 22],
])('pour %i sous, empile %i pièces', (amount, expected) => {
  const { container } = render(<CoinPile amount={amount} animated sparkling={false} />)

  expect(container.querySelectorAll('.coin-heap img')).toHaveLength(expected)
})
