export const checkAuth = () => {
  if (typeof window === 'undefined') return { isAuthenticated: false, userRole: null }
  
  const userRole = localStorage.getItem('userRole')
  const userPhone = localStorage.getItem('userPhone')
  
  return {
    isAuthenticated: !!(userRole && userPhone),
    userRole,
    userPhone
  }
}

export const clearAuth = () => {
  if (typeof window === 'undefined') return
  
  localStorage.removeItem('userRole')
  localStorage.removeItem('userPhone')
  document.cookie = 'userRole=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
  document.cookie = 'userPhone=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
}

export const setAuthCookies = (userRole: string, userPhone: string) => {
  if (typeof window === 'undefined') return
  
  document.cookie = `userRole=${userRole}; path=/`
  document.cookie = `userPhone=${userPhone}; path=/`
}