import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface UIState {
  isCartOpen: boolean
  isLoginModalOpen: boolean
  isProfileOpen: boolean
  isOrderDrawerOpen: boolean
  showOrderSuccess: boolean
  lastOrderId: string
  isLoading: boolean
  searchTerm: string
  selectedCategory: string
}

const initialState: UIState = {
  isCartOpen: false,
  isLoginModalOpen: false,
  isProfileOpen: false,
  isOrderDrawerOpen: false,
  showOrderSuccess: false,
  lastOrderId: '',
  isLoading: false,
  searchTerm: '',
  selectedCategory: 'all',
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setCartOpen: (state, action: PayloadAction<boolean>) => {
      state.isCartOpen = action.payload
    },
    setLoginModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isLoginModalOpen = action.payload
    },
    setProfileOpen: (state, action: PayloadAction<boolean>) => {
      state.isProfileOpen = action.payload
    },
    setOrderDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isOrderDrawerOpen = action.payload
    },
    setShowOrderSuccess: (state, action: PayloadAction<{ show: boolean; orderId?: string }>) => {
      state.showOrderSuccess = action.payload.show
      if (action.payload.orderId) {
        state.lastOrderId = action.payload.orderId
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload
    },
    setSelectedCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload
    },
  },
})

export const {
  setCartOpen,
  setLoginModalOpen,
  setProfileOpen,
  setOrderDrawerOpen,
  setShowOrderSuccess,
  setLoading,
  setSearchTerm,
  setSelectedCategory,
} = uiSlice.actions

export default uiSlice.reducer