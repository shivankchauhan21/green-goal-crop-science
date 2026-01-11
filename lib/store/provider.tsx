'use client'

import { Provider } from 'react-redux'
import { store } from './index'
import { useEffect } from 'react'
import { useAppDispatch } from './hooks'
import { initializeAuth } from './slices/authSlice'
import { initializeCart } from './slices/cartSlice'

function StoreInitializer() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    // Initialize auth and cart from localStorage on app start
    dispatch(initializeAuth())
    dispatch(initializeCart())
  }, [dispatch])

  return null
}

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <StoreInitializer />
      {children}
    </Provider>
  )
}