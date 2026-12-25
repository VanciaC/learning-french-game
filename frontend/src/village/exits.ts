import { GARMENTS_PATH } from '../workshop/corners'
import { PLACES, type PlaceId } from './places'

export type Exit = {
  path: string
  label: string
  /** Au village, l'héroïne ressort devant ce lieu. */
  from?: PlaceId
}

const WORKSHOP = '/atelier'

/** Les raccourcis entre deux lieux qui vont ensemble. */
const SHORTCUTS: Record<string, Exit> = {
  '/mercerie': { path: WORKSHOP, label: 'Atelier' },
  [WORKSHOP]: { path: '/mercerie', label: 'Mercerie' },
}

/** Les sorties à afficher dans la barre du haut. Aucune au village ni sur les pages de connexion. */
export function getExits(pathname: string): Exit[] {
  const place = PLACES.find(({ path }) => path && (pathname === path || pathname.startsWith(`${path}/`)))
  if (!place) return []

  const isSewing = place.path === WORKSHOP && pathname !== WORKSHOP
  const shortcut = isSewing ? { path: GARMENTS_PATH, label: 'Mes vêtements' } : SHORTCUTS[pathname]
  const village: Exit = { path: '/', label: 'Village', from: place.id }

  return shortcut ? [village, shortcut] : [village]
}
