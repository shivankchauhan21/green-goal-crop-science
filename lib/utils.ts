import { categories } from './data'

export function getCategoryLabel(category: string, t: any): string {
  const categoryMap: Record<string, string> = {
    'All': t.categories.all,
    'Insecticide': t.categories.insecticide,
    'Herbicide': t.categories.herbicide,
    'Fungicide': t.categories.fungicide
  }
  return categoryMap[category] || category
}