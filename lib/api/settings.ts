import { apiClient } from '@/lib/api-client'
import { ApiResult } from '@/lib/api-types'

export interface Setting {
  id: string
  key: string
  value: any
  category: string
  description: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export const settingsApi = {
  getSettings: async (params?: {
    category?: string
    activeOnly?: boolean
  }): Promise<ApiResult<{ settings: Setting[] }>> => {
    const searchParams = new URLSearchParams()
    if (params?.category) searchParams.set('category', params.category)
    if (params?.activeOnly !== undefined) searchParams.set('activeOnly', params.activeOnly.toString())
    
    const queryString = searchParams.toString()
    const endpoint = queryString ? `/settings?${queryString}` : '/settings'
    
    return await apiClient.get(endpoint)
  }
}
