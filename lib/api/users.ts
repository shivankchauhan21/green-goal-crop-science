import { apiClient } from '@/lib/api-client'
import { ApiResult } from '@/lib/api-types'

export interface ApiUser {
  id: string
  phone: string
  name: string
  role: 'user' | 'admin' | 'superadmin'
  email?: string
  address?: string
  created_at: string
  updated_at: string
}

export interface CreateUserRequest {
  phone: string
  password: string
  name: string
  role: 'user' | 'admin' | 'superadmin'
  zoneIds?: string[]
}

export const usersApi = {
  // Get all users (admin/superadmin only)
  getAllUsers: async (params?: {
    role?: string
    zoneId?: string
    page?: number
    limit?: number
  }): Promise<ApiResult<{ users: ApiUser[] }>> => {
    const searchParams = new URLSearchParams()
    if (params?.role) searchParams.set('role', params.role)
    if (params?.zoneId) searchParams.set('zoneId', params.zoneId)
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())

    const queryString = searchParams.toString()
    const endpoint = queryString ? `/admins/users?${queryString}` : '/admins/users'
    
    return await apiClient.get(endpoint)
  },

  // Create new user (admin/superadmin only)
  createUser: async (userData: CreateUserRequest): Promise<ApiResult<ApiUser>> => {
    return await apiClient.post('/users', userData)
  },

  // Get user by ID
  getUserById: async (userId: string): Promise<ApiResult<ApiUser>> => {
    return await apiClient.get(`/users/${userId}`)
  }
}