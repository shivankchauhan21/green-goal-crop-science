import { apiClient } from '@/lib/api-client'
import { ApiResult } from '@/lib/api-types'

export interface Zone {
  id: string
  name: string
  description?: string
  is_active: boolean
  created_at: string
}

export const zonesApi = {
  getZones: async (): Promise<ApiResult<{ zones: Zone[] }>> => {
    return await apiClient.get('/zones')
  },

  selectZone: async (zoneId: string): Promise<ApiResult<{ zone: Zone }>> => {
    return await apiClient.post('/users/profile/zone', { zoneId })
  }
}
