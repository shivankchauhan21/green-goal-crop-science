import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface AuthState {
  isAuthenticated: boolean
  userRole: 'user' | 'admin' | 'superadmin' | null
  userPhone: string | null
  userName: string | null
  accessToken: string | null
}

const initialState: AuthState = {
  isAuthenticated: false,
  userRole: null,
  userPhone: null,
  userName: null,
  accessToken: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<{ userRole: string; userPhone: string; userName?: string; accessToken?: string }>) => {
      state.isAuthenticated = true
      state.userRole = action.payload.userRole as AuthState['userRole']
      state.userPhone = action.payload.userPhone
      state.userName = action.payload.userName || null
      state.accessToken = action.payload.accessToken || null
      
      // Persist to localStorage and cookies
      if (typeof window !== 'undefined') {
        localStorage.setItem('userRole', action.payload.userRole)
        localStorage.setItem('userPhone', action.payload.userPhone)
        if (action.payload.userName) {
          localStorage.setItem('userName', action.payload.userName)
        }
        
        // Set cookies for middleware
        document.cookie = `userRole=${action.payload.userRole}; path=/`
        document.cookie = `userPhone=${action.payload.userPhone}; path=/`
      }
    },
    logout: (state) => {
      state.isAuthenticated = false
      state.userRole = null
      state.userPhone = null
      state.userName = null
      state.accessToken = null
      
      // Clear localStorage and cookies
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('userRole')
        localStorage.removeItem('userPhone')
        localStorage.removeItem('userName')
        
        // Clear cookies
        document.cookie = 'userRole=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
        document.cookie = 'userPhone=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
      }
    },
    initializeAuth: (state) => {
      if (typeof window !== 'undefined') {
        const accessToken = localStorage.getItem('accessToken')
        const userRole = localStorage.getItem('userRole')
        const userPhone = localStorage.getItem('userPhone')
        const userName = localStorage.getItem('userName')
        
        if (accessToken && userRole && userPhone) {
          state.isAuthenticated = true
          state.userRole = userRole as AuthState['userRole']
          state.userPhone = userPhone
          state.userName = userName
          state.accessToken = accessToken
          
          // Ensure cookies are set for middleware
          document.cookie = `userRole=${userRole}; path=/`
          document.cookie = `userPhone=${userPhone}; path=/`
        }
      }
    },
    updateToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', action.payload)
      }
    },
  },
})

export const { login, logout, initializeAuth, updateToken } = authSlice.actions
export default authSlice.reducer