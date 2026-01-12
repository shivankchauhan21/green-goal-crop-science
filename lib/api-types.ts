// API Response Types
export interface ApiResponse<T = any> {
  success: true
  data: T
  message?: string
}

export interface ApiError {
  success: false
  error: string
  code?: string
}

export type ApiResult<T = any> = ApiResponse<T> | ApiError

// Auth Types
export interface LoginRequest {
  phone: string
}

export interface VerifyOtpRequest {
  phone: string
  otp: string
}

export interface AuthResponse {
  user: {
    id: string
    phone: string
    role: 'user' | 'admin' | 'superadmin'
    name?: string
  }
  token: string
}

// Order Types
export interface CreateOrderRequest {
  items: Array<{
    productId: string
    quantity: number
  }>
  contextUserId?: string // For admin orders
}

export interface Order {
  id: string
  userId: string
  adminId?: string
  status: 'PLACED' | 'CONFIRMED' | 'PACKED' | 'BILLED' | 'OUT_FOR_DELIVERY' | 'DELIVERED'
  items: Array<{
    productId: string
    quantity: number
    price: number
  }>
  totalAmount: number
  createdAt: string
  deliveryOtp?: string
}