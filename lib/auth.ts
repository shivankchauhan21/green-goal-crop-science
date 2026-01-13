export const checkAuth = () => {
  if (typeof window === 'undefined') return { isAuthenticated: false, userRole: null }
  
  const accessToken = localStorage.getItem('accessToken')
  const userRole = localStorage.getItem('userRole')
  const userPhone = localStorage.getItem('userPhone')
  
  return {
    isAuthenticated: !!(accessToken && userRole && userPhone),
    userRole,
    userPhone,
    accessToken
  }
}

export const clearAuth = () => {
  if (typeof window === 'undefined') return
  
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('userRole')
  localStorage.removeItem('userPhone')
  localStorage.removeItem('userName')
  document.cookie = 'userRole=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
  document.cookie = 'userPhone=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
}

export const setAuthCookies = (userRole: string, userPhone: string) => {
  if (typeof window === 'undefined') return
  
  document.cookie = `userRole=${userRole}; path=/`
  document.cookie = `userPhone=${userPhone}; path=/`
}

export const getAuthToken = () => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('accessToken')
}

export const refreshAuthToken = async () => {
  if (typeof window === 'undefined') return null
  
  const refreshToken = localStorage.getItem('refreshToken')
  if (!refreshToken) return null
  
  try {
    const response = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'refresh', refreshToken })
    })
    
    const data = await response.json()
    
    if (data.success) {
      localStorage.setItem('accessToken', data.data.accessToken)
      return data.data.accessToken
    }
    
    return null
  } catch {
    return null
  }
}

export const apiRequest = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken()
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  }
  
  let response = await fetch(url, { ...options, headers })
  
  // If unauthorized, try to refresh token
  if (response.status === 401 && token) {
    const newToken = await refreshAuthToken()
    if (newToken) {
      response = await fetch(url, {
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