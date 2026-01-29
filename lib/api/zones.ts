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
  // Get zones (all zones or admin's assigned zones)
  getZones: async (adminId?: string): Promise<ApiResult<{ zones: Zone[] }>> => {
    const url = adminId ? `/zones?adminId=${adminId}` : '/zones'
    return await apiClient.get(url)
  },

  // Get zone by ID
  getZoneById: async (zoneId: string): Promise<ApiResult<Zone>> => {
    return await apiClient.get(`/zones/${zoneId}`)
  },

  // Select zone for user
  selectZone: async (zoneId: string): Promise<ApiResult<{ zone: Zone }>> => {
    return await apiClient.post('/users/profile/zone', { zoneId })
  }
}