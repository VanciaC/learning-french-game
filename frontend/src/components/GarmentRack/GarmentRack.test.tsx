import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import type { Creation } from '../../types/Sewing'
import GarmentRack from './GarmentRack'

const SKIRT: Creation = {
  id: 1,
  pattern: 'skirt',
  name: 'Jupe',
  fabric: 'linen',
  color: 'sage',
  accentColor: null,
  threadColor: 'cream',
  buttonColor: null,
  steps: ['cutting', 'stitching', 'ironing'],
  scores: [80],
  currentStep: 'stitching',
  quality: null,
  materialsValue: 45,
  price: null,
}

afterEach(cleanup)

it('pend les vêtements finis et laisse les autres sur l’établi', () => {
  const onSelect = vi.fn()
  const finished = { ...SKIRT, id: 2, scores: [95, 95, 95], currentStep: null, quality: 95, price: 72 }
  render(<GarmentRack creations={[SKIRT, finished]} selectedId={null} onSelect={onSelect} />)

  expect(screen.getByRole('button', { name: 'Jupe, 1 étape sur 3' })).toHaveClass('rack-mat')
  const masterpiece = screen.getByRole('button', { name: 'Jupe, chef-d’œuvre' })
  expect(masterpiece).toHaveClass('rack-hanger')
  expect(masterpiece.querySelector('.quality-masterpiece')).toBeInTheDocument()

  fireEvent.click(masterpiece)
  expect(onSelect).toHaveBeenCalledWith(2)
})

it('dit combien de vêtements ne tiennent plus sur la tringle', () => {
  const finished = [1, 2, 3, 4, 5, 6].map((id) => ({ ...SKIRT, id, scores: [70, 70, 70], currentStep: null, quality: 70, price: 50 }))
  render(<GarmentRack creations={finished} selectedId={null} onSelect={vi.fn()} />)

  expect(screen.getAllByRole('button')).toHaveLength(4)
  expect(screen.getByText('+ 2')).toBeInTheDocument()
})
