import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it } from 'vitest'
import type { Item } from '../../types/Item'
import type { Garment } from '../../types/Sewing'
import DifficultyMeter from './DifficultyMeter'

const COAT: Garment = {
  pattern: 'coat',
  fabric: 'silk',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}
const IRON = { code: 'iron', name: 'Fer à vapeur', owned: false } as Item

afterEach(cleanup)

it('montre ce que l’outil changerait quand on ne l’a pas', () => {
  render(<DifficultyMeter garment={COAT} tool={IRON} />)

  expect(screen.getByText('Difficulté : 10 / 10')).toBeInTheDocument()
  expect(screen.getByText('Avec l’outil (Fer à vapeur) : 9 / 10')).toBeInTheDocument()
})

it('montre ce que l’outil enlève quand on l’a', () => {
  const { container } = render(<DifficultyMeter garment={COAT} tool={{ ...IRON, owned: true }} />)

  expect(screen.getByText('Difficulté : 9 / 10')).toBeInTheDocument()
  expect(container.querySelectorAll('.is-saved')).toHaveLength(1)
})
