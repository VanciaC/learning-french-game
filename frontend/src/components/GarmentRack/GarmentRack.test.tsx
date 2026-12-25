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
  render(<GarmentRack creations={[SKIRT, finished]} capacity={5} selectedId={null} onSelect={onSelect} />)

  expect(screen.getByRole('button', { name: 'Jupe, 1 étape sur 3' })).toHaveClass('rack-mat')
  const masterpiece = screen.getByRole('button', { name: 'Jupe, chef-d’œuvre' })
  expect(masterpiece).toHaveClass('rack-hanger')
  expect(masterpiece.querySelector('.quality-masterpiece')).toBeInTheDocument()

  fireEvent.click(masterpiece)
  expect(onSelect).toHaveBeenCalledWith(2)
})

it('range chaque modèle à sa place', () => {
  const finished = ['dress', 'scrunchie', 'cushion'].map((pattern, id) => ({ ...SKIRT, id, pattern, name: pattern, currentStep: null, quality: 70 }))
  render(<GarmentRack creations={finished} capacity={1} selectedId={null} onSelect={vi.fn()} />)

  expect(screen.getByRole('button', { name: /dress/ })).toHaveClass('rack-hanger')
  expect(screen.getByRole('button', { name: /scrunchie/ })).toHaveClass('rack-peg')
  expect(screen.getByRole('button', { name: /cushion/ })).toHaveClass('rack-shelf')
})

it.each([1, 5])('pose un tapis de coupe par vêtement qu’on peut garder en cours : %i', (capacity) => {
  const { container } = render(<GarmentRack creations={[SKIRT]} capacity={capacity} selectedId={null} onSelect={vi.fn()} />)

  expect(container.querySelectorAll('.rack-mat')).toHaveLength(capacity)
})

it('serre la tringle au lieu de laisser des vêtements dehors', () => {
  const finished = Array.from({ length: 12 }, (_, id) => ({ ...SKIRT, id, currentStep: null, quality: 70 }))
  render(<GarmentRack creations={finished} capacity={1} selectedId={null} onSelect={vi.fn()} />)

  const garments = screen.getAllByRole('button')
  expect(garments).toHaveLength(12)
  const last = garments[11].style
  expect(parseFloat(last.left) + parseFloat(last.width)).toBeLessThanOrEqual(96)
})
