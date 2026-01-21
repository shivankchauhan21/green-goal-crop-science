import { apiClient } from '@/lib/api-client'
import { ApiResult } from '@/lib/api-types'

export interface Coupon {
  id: string
  code: string
  description: string
  discount_type: 'PERCENTAGE' | 'FIXED'
  discount_value: number
  min_order_amount: number
  max_discount_amount?: number
  usage_limit?: number
  used_count: number
  valid_from: string
  valid_until?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ValidateCouponResponse {
  valid: boolean
  coupon?: Coupon
  discountAmount?: number
  error?: string
}

export interface CreateCouponRequest {
  code: string
  description?: string
  discountType: 'PERCENTAGE' | 'FIXED'
  discountValue: number
  minOrderAmount?: number
  maxDiscountAmount?: number
  usageLimit?: number
  validFrom?: string
  validUntil?: string
}

export const couponsApi = {
  // Validate coupon code
  validateCoupon: async (code: string, orderAmount: number): Promise<ApiResult<ValidateCouponResponse>> => {
    try {
      console.log('Validating coupon:', code, 'for amount:', orderAmount)
      const result = await apiClient.get(`/coupons?includeInactive=false`)
      
      console.log('Coupons API result:', result)
      
      if (!result.success || !result.data?.coupons) {
        console.error('Failed to fetch coupons:', result)
        return { success: false, error: 'Failed to fetch coupons' }
      }

      const coupon = result.data.coupons.find((c: Coupon) => c.code === code.toUpperCase())
      
      console.log('Found coupon:', coupon)
      
      if (!coupon) {
        return { 
          success: true, 
          data: { valid: false, error: 'Invalid coupon code' } 
        }
      }

      if (!coupon.is_active) {
        return { 
          success: true, 
          data: { valid: false, error: 'Coupon is not active' } 
        }
      }

      const now = new Date()
      if (coupon.valid_from && new Date(coupon.valid_from) > now) {
        return { 
          success: true, 
          data: { valid: false, error: 'Coupon is not yet valid' } 
        }
      }

      if (coupon.valid_until && new Date(coupon.valid_until) < now) {
        return { 
          success: true, 
          data: { valid: false, error: 'Coupon has expired' } 
        }
      }

      if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
        return { 
          success: true, 
          data: { valid: false, error: 'Coupon usage limit reached' } 
        }
      }

      if (coupon.min_order_amount && orderAmount < coupon.min_order_amount) {
        return { 
          success: true, 
          data: { 
            valid: false, 
            error: `Minimum order amount of ₹${coupon.min_order_amount} required` 
          } 
        }
      }

      // Calculate discount
      let discountAmount = 0
      if (coupon.discount_type === 'PERCENTAGE') {
        discountAmount = (orderAmount * coupon.discount_value) / 100
      } else if (coupon.discount_type === 'FIXED') {
        discountAmount = coupon.discount_value
      }

      // Apply max discount limit if set
      if (coupon.max_discount_amount && discountAmount > coupon.max_discount_amount) {
        discountAmount = coupon.max_discount_amount
      }

      // Ensure discount doesn't exceed order amount
      if (discountAmount > orderAmount) {
        discountAmount = orderAmount
      }

      console.log('Coupon valid! Discount amount:', discountAmount)

      return { 
        success: true, 
        data: { 
          valid: true, 
          coupon, 
          discountAmount 
        } 
      }
    } catch (error) {
      console.error('Coupon validation error:', error)
      return { success: false, error: 'Failed to validate coupon' }
    }
  },

  // Get all coupons (admin only)
  getCoupons: async (includeInactive = false): Promise<ApiResult<{ coupons: Coupon[] }>> => {
    const params = includeInactive ? '?includeInactive=true' : ''
    return await apiClient.get(`/coupons${params}`)
  },

  // Get coupon by ID (admin only)
  getCouponById: async (couponId: string): Promise<ApiResult<Coupon>> => {
    return await apiClient.get(`/coupons/${couponId}`)
  },

  // Create new coupon (superadmin only)
  createCoupon: async (couponData: CreateCouponRequest): Promise<ApiResult<Coupon>> => {
    return await apiClient.post('/coupons', couponData)
  }
}
