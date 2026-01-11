import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { CartItem } from '@/lib/data'

export interface CartState {
  items: CartItem[]
  contextUser?: string // For admin mode: placing order for specific user
}

const initialState: CartState = {
  items: [],
  contextUser: undefined,
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<string>) => {
      const productId = action.payload
      const existing = state.items.find(item => item.productId === productId)
      
      if (existing) {
        existing.quantity += 1
      } else {
        state.items.push({ productId, quantity: 1 })
      }
      
      // Persist to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('cart', JSON.stringify(state.items))
      }
    },
    updateQuantity: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      const { productId, quantity } = action.payload
      
      if (quantity <= 0) {
        state.items = state.items.filter(item => item.productId !== productId)
      } else {
        const existing = state.items.find(item => item.productId === productId)
        if (existing) {
          existing.quantity = quantity
        }
      }
      
      // Persist to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('cart', JSON.stringify(state.items))
      }
    },
    clearCart: (state) => {
      state.items = []
      
      // Clear from localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('cart')
      }
    },
    setContextUser: (state, action: PayloadAction<string | undefined>) => {
      state.contextUser = action.payload
    },
    initializeCart: (state) => {
      if (typeof window !== 'undefined') {
        const savedCart = localStorage.getItem('cart')
        if (savedCart) {
          try {
            state.items = JSON.parse(savedCart)
          } catch (error) {
            console.error('Error parsing saved cart:', error)
            state.items = []
          }
        }
      }
    },
  },
})

export const { addToCart, updateQuantity, clearCart, setContextUser, initializeCart } = cartSlice.actions
export default cartSlice.reducer