import { apiClient } from '@/lib/api-client'
import { ApiResult } from '@/lib/api-types'

export interface ApiCategory {
  id: string
  name: string
  slug: string
  description?: string
  parent_id?: string
  display_order: number
  is_active: boolean
  created_at: string
}

export const categoriesApi = {
  getCategories: async (params?: {
    includeInactive?: boolean
    parentId?: string
  }): Promise<ApiResult<ApiCategory[]>> => {
    const searchParams = new URLSearchParams()
    if (params?.includeInactive) searchParams.set('includeInactive', 'true')
    if (params?.parentId) searchParams.set('parentId', params.parentId)

    const queryString = searchParams.toString()
    const endpoint = queryString ? `/products/categories?${queryString}` : '/products/categories'
    
    return await apiClient.get(endpoint)
  }
}