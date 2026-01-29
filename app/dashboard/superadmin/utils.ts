import { Zone } from './types'

export const fetchZones = async (): Promise<Zone[]> => {
  // Check cache first
  const cachedZones = localStorage.getItem('zones_cache')
  const cacheTime = localStorage.getItem('zones_cache_time')
  
  if (cachedZones && cacheTime) {
    const isExpired = Date.now() - parseInt(cacheTime) > 5 * 60 * 1000 // 5 minutes
    if (!isExpired) {
      return JSON.parse(cachedZones)
    }
  }

  try {
    const token = localStorage.getItem('accessToken')
    const response = await fetch('/api/zones', {
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` })
      }
    })
    
    const data = await response.json()
    if (data.success) {
      const zonesData = data.data.zones || data.data || []
      
      // Cache zones
      localStorage.setItem('zones_cache', JSON.stringify(zonesData))
      localStorage.setItem('zones_cache_time', Date.now().toString())
      
      return zonesData
    }
  } catch (error) {
    console.error('Failed to fetch zones:', error)
  }
  
  return []
}

export const getAuthHeaders = () => {
  const token = localStorage.getItem('accessToken')
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}