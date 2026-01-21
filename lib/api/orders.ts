import { apiClient } from '@/lib/api-client'
import { ApiResult } from '@/lib/api-types'

export interface ApiOrderItem {
  productId: string
  quantity: number
  unitPrice?: number
  productName?: string
  productSku?: string
}

export interface ApiOrder {
  id: string
  orderNumber: string
  userId: string
  adminId?: string
  status: 'PLACED' | 'CONFIRMED' | 'PACKED' | 'BILLED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED'
  items: ApiOrderItem[]
  subtotal: number
  discountAmount?: number
  taxAmount: number
  totalAmount: number
  couponCode?: string
  deliveryAddress?: string
  deliveryOtp?: string
  notes?: string
  createdAt: string
  updatedAt: string
  user?: {
    id: string
    name: string
    phone: string
  }
  admin?: {
    id: string
    name: string
  }
}

export interface CreateOrderRequest {
  items: Array<{
    productId: string
    quantity: number
  }>
  deliveryAddress?: string
  notes?: string
  couponCode?: string
  userId?: string // For admin creating orders for users
}

export const ordersApi = {
  // Get user's orders
  getUserOrders: async (params?: {
    userId?: string
    adminId?: string
    status?: string
    page?: number
    limit?: number
  }): Promise<ApiResult<{ orders: ApiOrder[] }>> => {
    const searchParams = new URLSearchParams()
    if (params?.userId) searchParams.set('userId', params.userId)
    if (params?.adminId) searchParams.set('adminId', params.adminId)
    if (params?.status) searchParams.set('status', params.status)
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())

    const queryString = searchParams.toString()
    const endpoint = queryString ? `/users/orders?${queryString}` : '/users/orders'
    
    return await apiClient.get(endpoint)
  },

  // Get specific order details
  getOrderDetails: async (orderId: string): Promise<ApiResult<ApiOrder>> => {
    return await apiClient.get(`/users/orders/${orderId}`)
  },

  // Create new order
  createOrder: async (orderData: CreateOrderRequest): Promise<ApiResult<ApiOrder>> => {
    return await apiClient.post('/users/orders', orderData)
  },

  // Cancel order
  cancelOrder: async (orderId: string): Promise<ApiResult<void>> => {
    return await apiClient.delete(`/users/orders/${orderId}`)
  }
}