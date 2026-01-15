import { apiClient } from '@/lib/api-client'
import { ApiResult } from '@/lib/api-types'

export interface ApiProduct {
  id: string
  name: string
  slug: string
  description?: string
  price: number
  unit: string
  stock: number
  sku?: string
  is_active: boolean
  category: {
    id: string
    name: string
    slug: string
  }
  images: Array<{
    image_url: string
    alt_text?: string
    is_primary: boolean
  }>
  created_at: string
}

export interface ProductsResponse {
  products: ApiProduct[]
  total: number
  page: number
  limit: number
}

export const productsApi = {
  getProducts: async (params?: {
    page?: number
    limit?: number
    search?: string
    categoryId?: string
  }): Promise<ApiResult<ApiProduct[]>> => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.search) searchParams.set('search', params.search)
    if (params?.categoryId) searchParams.set('categoryId', params.categoryId)

    const queryString = searchParams.toString()
    const endpoint = queryString ? `/products?${queryString}` : '/products'
    
    return await apiClient.get(endpoint)
  },

  getProductById: async (productId: string): Promise<ApiResult<ApiProduct>> => {
    return await apiClient.get(`/products/${productId}`)
  }
}