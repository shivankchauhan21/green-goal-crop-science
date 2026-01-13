import { getAuthToken, refreshAuthToken } from './auth'

export class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl
  }

  private async request(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const token = getAuthToken()
    
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers
    }
    
    let response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers
    })
    
    // If unauthorized, try to refresh token
    if (response.status === 401 && token) {
      const newToken = await refreshAuthToken()
      if (newToken) {
        response = await fetch(`${this.baseUrl}${endpoint}`, {
          ...options,
          headers: {
            ...headers,
            Authorization: `Bearer ${newToken}`
          }
        })
      }
    }
    
    return response
  }

  async get(endpoint: string): Promise<any> {
    const response = await this.request(endpoint, { method: 'GET' })
    return response.json()
  }

  async post(endpoint: string, data?: any): Promise<any> {
    const response = await this.request(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined
    })
    return response.json()
  }

  async put(endpoint: string, data?: any): Promise<any> {
    const response = await this.request(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined
    })
    return response.json()
  }

  async delete(endpoint: string): Promise<any> {
    const response = await this.request(endpoint, { method: 'DELETE' })
    return response.json()
  }
}

export const apiClient = new ApiClient()