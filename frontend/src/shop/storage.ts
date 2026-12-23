import type { Material, MaterialStore, MaterialType } from '../types/Material'

export function countStock(material: Material): number {
  return Object.values(material.stock).reduce((total, quantity) => total + quantity, 0)
}

export function countStored(store: MaterialStore, type: MaterialType): number {
  return store.materials
    .filter((material) => material.type === type)
    .reduce((total, material) => total + countStock(material), 0)
}