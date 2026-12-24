import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import type { Garment } from '../../types/Sewing'
import GarmentIcon from './GarmentIcon'

const SKIRT: Garment = {
  pattern: 'skirt',
  fabric: 'cotton',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
}

afterEach(cleanup)

it('dessine une trace par étape ratée, plus grosse si la note est très basse', () => {
  const { container } = render(
    <GarmentIcon garment={SKIRT} flaws={[{ step: 'cutting', isBig: false }, { step: 'weaving', isBig: true }]} />,
  )

  const rows = [...container.querySelectorAll<HTMLElement>('.garment-flaw')].map(
    ({ style }) => style.backgroundPosition.split(' ')[1],
  )
  expect(rows).toEqual(['0%', '100%'])
})

it('ne dessine aucune trace sans défaut', () => {
  const { container } = render(<GarmentIcon garment={SKIRT} />)

  expect(container.querySelectorAll('.garment-flaw')).toHaveLength(0)
})
